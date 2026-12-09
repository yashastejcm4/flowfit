package com.yash.flowfit;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/* Small shared store: the workout state the app last sent, and taps made from the notification/widget while the app was closed. */
final class FlowfitStore {
    static Context ctx;
    private static SharedPreferences p(Context c) { return c.getSharedPreferences("flowfit_native", Context.MODE_PRIVATE); }
    static JSONObject state(Context c) {
        try { return new JSONObject(p(c).getString("state", "{}")); } catch (Exception e) { return new JSONObject(); }
    }
    static void saveState(Context c, JSONObject st) { p(c).edit().putString("state", st.toString()).apply(); }
    static synchronized void push(Context c, JSONObject item) {
        try {
            JSONArray q = new JSONArray(p(c).getString("queue", "[]"));
            q.put(item);
            p(c).edit().putString("queue", q.toString()).apply();
        } catch (Exception ignored) { }
    }
    static synchronized JSONArray takeQueue(Context c) {
        JSONArray q;
        try { q = new JSONArray(p(c).getString("queue", "[]")); } catch (Exception e) { q = new JSONArray(); }
        p(c).edit().putString("queue", "[]").apply();
        return q;
    }
}
