package com.yash.flowfit;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONArray;
import org.json.JSONObject;

/* Buttons on the notification and widget. The app isn't running here, so we log the tap, move the notification on,
   and the app applies the taps (with the coach's reply) the next time it opens. */
public class ActionReceiver extends BroadcastReceiver {
    static final String DONE = "com.yash.flowfit.DONE", PLUS = "com.yash.flowfit.PLUS", SKIP = "com.yash.flowfit.SKIP", REST_OVER = "com.yash.flowfit.REST_OVER";

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (a == null) return;
        JSONObject st = FlowfitStore.state(c);
        if (!st.optBoolean("active")) return;
        long now = System.currentTimeMillis();
        try {
            if (DONE.equals(a)) {
                JSONObject cur = st.optJSONObject("cur");
                if (cur == null) return;
                JSONObject it = new JSONObject();
                it.put("t", "done"); it.put("eid", cur.optString("eid")); it.put("j", cur.optInt("j"));
                it.put("at", now);
                FlowfitStore.push(c, it);
                JSONArray plan = st.optJSONArray("plan");
                JSONArray rest = new JSONArray();
                if (plan != null) for (int k = 1; k < plan.length(); k++) rest.put(plan.get(k));
                st.put("plan", rest);
                JSONObject next = rest.length() > 0 ? rest.getJSONObject(0) : null;
                if (next != null) { st.put("cur", next); st.put("restEnd", now + cur.optLong("rest", 90) * 1000); }
                else { st.remove("cur"); st.put("restEnd", 0); }
                st.put("note", "");
            } else if (PLUS.equals(a)) {
                long end = st.optLong("restEnd", 0);
                if (end <= now) return;
                st.put("restEnd", end + 15000);
                JSONObject it = new JSONObject(); it.put("t", "rest"); it.put("end", end + 15000); FlowfitStore.push(c, it);
            } else if (SKIP.equals(a)) {
                st.put("restEnd", 0);
                JSONObject it = new JSONObject(); it.put("t", "rest"); it.put("end", 0); FlowfitStore.push(c, it);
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
