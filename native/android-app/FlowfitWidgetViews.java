package com.yash.flowfit;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

/* Draws both widgets from the shared state: today's workout before you train, the live set while you train. */
final class FlowfitWidgetViews {
    static PendingIntent open(Context c, String go, int req) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (go != null) i.putExtra("ff_go", go);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews build(Context c, boolean small) {
        JSONObject st = FlowfitStore.state(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), small ? R.layout.ff_widget_small : R.layout.ff_widget_medium);
        long now = System.currentTimeMillis(), restEnd = st.optLong("restEnd", 0), started = st.optLong("started", now);
        boolean active = st.optBoolean("active"), resting = active && restEnd > now;
        int streak = st.optInt("streak", 0);
        JSONObject today = st.optJSONObject("today"), cur = st.optJSONObject("cur");
        v.setOnClickPendingIntent(R.id.ffw_root, open(c, null, 20));
        v.setTextViewText(R.id.ffw_streak, String.valueOf(streak));
        v.setViewVisibility(R.id.ffw_fire, streak > 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_streak, streak > 0 ? View.VISIBLE : View.GONE);
        if (active) {
            v.setViewVisibility(R.id.ffw_timer, View.VISIBLE);
            if (resting) {
                v.setChronometer(R.id.ffw_timer, SystemClock.elapsedRealtime() + (restEnd - now), null, true);
                if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.ffw_timer, true);
            } else {
                v.setChronometer(R.id.ffw_timer, SystemClock.elapsedRealtime() - (now - started), null, true);
                if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.ffw_timer, false);
            }
            // while training the timer is the headline; the workout name sits in the small line above it
            v.setViewVisibility(R.id.ffw_title, small ? View.GONE : (resting ? View.VISIBLE : View.GONE));
            v.setTextViewText(R.id.ffw_title, "Rest");
        } else {
            v.setViewVisibility(R.id.ffw_timer, View.GONE);
            v.setViewVisibility(R.id.ffw_title, View.VISIBLE);
            v.setTextViewText(R.id.ffw_title, today != null ? today.optString("name", "Flowfit") : "Flowfit");
        }
        if (small) return v;

        String eyebrow, sub;
        if (active) {
            eyebrow = st.optString("day", "Workout");
            sub = cur != null ? (resting ? "Next: " : "") + FlowfitNotif.setLine(cur) : "All sets done. Open Flowfit to finish";
        } else if (today != null && today.optInt("n", 0) > 0) {
            eyebrow = "Today · Day " + today.optInt("day", 1);
            sub = today.optInt("n") + " exercises · ~" + today.optInt("mins", 45) + " min";
        } else {
            eyebrow = "Today";
            sub = today != null ? today.optString("sub", "Rest day") : "Open Flowfit to set up your plan";
        }
        v.setTextViewText(R.id.ffw_eyebrow, eyebrow);
        v.setTextViewText(R.id.ffw_sub, sub);
        // one main button: Start before, Done set while training, Skip rest while resting
        String btn = null; PendingIntent pi = null;
        if (!active && today != null && today.optInt("n", 0) > 0) { btn = "Start"; pi = open(c, "start", 21); }
        else if (active && resting) { btn = "Skip rest"; pi = FlowfitNotif.action(c, ActionReceiver.SKIP, 22); }
        else if (active && cur != null) { btn = "Done set"; pi = FlowfitNotif.action(c, ActionReceiver.DONE, 23); }
        v.setViewVisibility(R.id.ffw_btn, btn != null ? View.VISIBLE : View.GONE);
        if (btn != null) { v.setTextViewText(R.id.ffw_btn, btn); v.setOnClickPendingIntent(R.id.ffw_btn, pi); }
        return v;
    }
}
