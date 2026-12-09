package com.yash.flowfit;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONArray;
import org.json.JSONObject;

/* Buttons on the notification and widget. The app isn't running here, so we change the shared state, redraw,
   and log each tap; the app applies the log (and the coach replies) the next time it opens. */
public class ActionReceiver extends BroadcastReceiver {
    static final String P = "com.yash.flowfit.";
    static final String DONE = P + "DONE", PLUS = P + "PLUS", SKIP = P + "SKIP", REST_OVER = P + "REST_OVER",
        W_UP = P + "W_UP", W_DN = P + "W_DN", R_UP = P + "R_UP", R_DN = P + "R_DN", EX_NEXT = P + "EX_NEXT", EX_PREV = P + "EX_PREV";

    static void log(Context c, String t, JSONObject extra) {
        try {
            JSONObject it = extra == null ? new JSONObject() : extra;
            it.put("t", t); it.put("at", System.currentTimeMillis());
            FlowfitStore.push(c, it);
        } catch (Exception ignored) { }
    }

    /* change weight/reps of the current set and the sets after it in the same exercise (like the app does) */
    static void adjust(JSONObject st, boolean weight, int dir) throws Exception {
        JSONArray plan = st.optJSONArray("plan");
        JSONObject cur = st.optJSONObject("cur");
        if (plan == null || cur == null) return;
        String eid = cur.optString("eid");
        double nv;
        if (weight) nv = Math.max(0, Math.round((cur.optDouble("wv", 0) + dir * cur.optDouble("step", 2.5)) * 10) / 10.0);
        else nv = Math.max(1, Math.min(100, cur.optInt("r", 1) + dir));
        for (int k = 0; k < plan.length(); k++) {
            JSONObject it = plan.getJSONObject(k);
            if (!eid.equals(it.optString("eid")) || it.optBoolean("drop")) continue;
            if (weight) it.put("wv", nv); else it.put("r", (int) nv);
        }
        st.put("cur", plan.getJSONObject(0));
    }

    /* ‹ › move between exercises: › sends the current one to the end (do it later), ‹ brings the last one forward */
    static void cycle(JSONObject st, boolean forward) throws Exception {
        JSONArray plan = st.optJSONArray("plan");
        if (plan == null || plan.length() == 0) return;
        java.util.List<String> order = new java.util.ArrayList<>();
        java.util.Map<String, java.util.List<JSONObject>> groups = new java.util.LinkedHashMap<>();
        for (int k = 0; k < plan.length(); k++) {
            JSONObject it = plan.getJSONObject(k);
            String e = it.optString("eid");
            if (!groups.containsKey(e)) { groups.put(e, new java.util.ArrayList<>()); order.add(e); }
            groups.get(e).add(it);
        }
        if (order.size() < 2) return;
        if (forward) order.add(order.remove(0)); else order.add(0, order.remove(order.size() - 1));
        JSONArray np = new JSONArray();
        for (String e : order) for (JSONObject it : groups.get(e)) np.put(it);
        st.put("plan", np);
        st.put("cur", np.getJSONObject(0));
        JSONObject ex = new JSONObject();
        ex.put("eids", new JSONArray(order)); ex.put("later", forward ? order.get(order.size() - 1) : "");
        log(FlowfitStore.ctx, "order", ex);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (a == null) return;
        FlowfitStore.ctx = c.getApplicationContext();
        JSONObject st = FlowfitStore.state(c);
        if (!st.optBoolean("active")) return;
        long now = System.currentTimeMillis();
        try {
            JSONObject cur = st.optJSONObject("cur");
            if (DONE.equals(a)) {
                if (cur == null) return;
                JSONObject it = new JSONObject();
                it.put("eid", cur.optString("eid")); it.put("j", cur.optInt("j")); it.put("wv", cur.optDouble("wv")); it.put("r", cur.optInt("r"));
                log(c, "done", it);
                JSONArray plan = st.optJSONArray("plan"), rest = new JSONArray();
                if (plan != null) for (int k = 1; k < plan.length(); k++) rest.put(plan.get(k));
                st.put("plan", rest);
                JSONObject next = rest.length() > 0 ? rest.getJSONObject(0) : null;
                if (next != null) { st.put("cur", next); st.put("restEnd", now + cur.optLong("rest", 90) * 1000); }
                else { st.remove("cur"); st.put("restEnd", 0); }
                st.put("note", "");
            } else if (W_UP.equals(a) || W_DN.equals(a) || R_UP.equals(a) || R_DN.equals(a)) {
                adjust(st, a.startsWith(P + "W"), a.endsWith("UP") ? 1 : -1);
                JSONObject n = st.optJSONObject("cur");
                if (n != null) { JSONObject it = new JSONObject(); it.put("eid", n.optString("eid")); it.put("wv", n.optDouble("wv")); it.put("r", n.optInt("r")); log(c, "set", it); }
            } else if (EX_NEXT.equals(a) || EX_PREV.equals(a)) {
                cycle(st, EX_NEXT.equals(a));
            } else if (PLUS.equals(a)) {
                long end = st.optLong("restEnd", 0);
                if (end <= now) return;
                st.put("restEnd", end + 15000);
                JSONObject it = new JSONObject(); it.put("end", end + 15000); log(c, "rest", it);
            } else if (SKIP.equals(a)) {
                st.put("restEnd", 0);
                JSONObject it = new JSONObject(); it.put("end", 0); log(c, "rest", it);
            } else if (REST_OVER.equals(a)) {
                long end = st.optLong("restEnd", 0);
                if (end == 0 || end - now > 2000) return;
                st.put("restEnd", 0);
                if (!FlowfitNative.inForeground) FlowfitNotif.restOverAlert(c, st);
            }
            FlowfitStore.saveState(c, st);
            FlowfitNotif.show(c, st);
            FlowfitNotif.scheduleRest(c, st.optLong("restEnd", 0));
            FlowfitWidgetHook.refresh(c);
        } catch (Exception ignored) { }
    }
}
