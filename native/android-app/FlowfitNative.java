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
