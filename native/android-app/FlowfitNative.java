package com.yash.flowfit;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONObject;

/* Bridge from the web app: it sends the live workout state; we keep the notification (and widget) in step with it. */
@CapacitorPlugin(name = "FlowfitNative")
public class FlowfitNative extends Plugin {
    static volatile boolean inForeground = false;
    static volatile String launchGo = null;

    @PluginMethod
    public void update(PluginCall call) {
        try {
            JSONObject st = new JSONObject(call.getString("state", "{}"));
            FlowfitStore.saveState(getContext(), st);
            FlowfitNotif.show(getContext(), st);
            FlowfitNotif.scheduleRest(getContext(), st.optBoolean("active") ? st.optLong("restEnd", 0) : 0);
            FlowfitWidgetHook.refresh(getContext());
            call.resolve();
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void summary(PluginCall call) {
        FlowfitNotif.summary(getContext(), call.getString("title", "Workout saved"), call.getString("text", ""));
        call.resolve();
    }

    /* dark clock and icons on the light theme. Some phones forget it, so the activity sets it again when it comes back */
    static Boolean lightBars = null;
    @PluginMethod
    public void bars(PluginCall call) {
        lightBars = call.getBoolean("light", false);
        getActivity().runOnUiThread(() -> applyBars(getActivity()));
        call.resolve();
    }
    @SuppressWarnings("deprecation")
    static void applyBars(android.app.Activity a) {
        if (lightBars == null || a == null) return;
        try {
            android.view.View v = a.getWindow().getDecorView();
            int f = v.getSystemUiVisibility(), l = android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            v.setSystemUiVisibility(lightBars ? f | l : f & ~l);
            androidx.core.view.WindowCompat.getInsetsController(a.getWindow(), v).setAppearanceLightStatusBars(lightBars);
        } catch (Exception ignored) { }
    }

    /* how far the middle of the page is from the middle of the screen, in dp, so the page's logo sits exactly on the launch screen's */
    @PluginMethod
    public void place(PluginCall call) {
        android.webkit.WebView v = getBridge().getWebView();
        v.postDelayed(() -> {
            JSObject r = new JSObject();
            try {
                int[] p = new int[2];
                v.getLocationOnScreen(p);
                android.view.View root = v.getRootView();
                r.put("dy", (root.getHeight() / 2f - p[1] - v.getHeight() / 2f) / v.getResources().getDisplayMetrics().density);
            } catch (Exception e) { r.put("dy", 0); }
            call.resolve(r);
        }, 32);
    }

    @PluginMethod
    public void takeLaunch(PluginCall call) {
        JSObject r = new JSObject();
        r.put("go", launchGo == null ? "" : launchGo);
        launchGo = null;
        call.resolve(r);
    }

    @PluginMethod
    public void takeQueue(PluginCall call) {
        JSONArray q = FlowfitStore.takeQueue(getContext());
        JSObject r = new JSObject();
        r.put("items", q.toString());
        call.resolve(r);
    }
}
