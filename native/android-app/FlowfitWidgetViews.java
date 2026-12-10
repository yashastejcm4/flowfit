package com.yash.flowfit;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

/* The Flowfit widget: today's workout and Start before you train; while you train, the current set with − / + and a tick. */
final class FlowfitWidgetViews {
    static PendingIntent open(Context c, String go, int req) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (go != null) i.putExtra("ff_go", go);
        return PendingIntent.getActivity(c, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews build(Context c) {
        JSONObject st = FlowfitStore.state(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.ff_widget_medium);
        long now = System.currentTimeMillis(), restEnd = st.optLong("restEnd", 0), started = st.optLong("started", now);
        boolean active = st.optBoolean("active"), resting = active && restEnd > now;
        int streak = st.optInt("streak", 0);
        JSONObject today = st.optJSONObject("today"), cur = st.optJSONObject("cur");
        v.setOnClickPendingIntent(R.id.ffw_root, open(c, null, 40));
        v.setTextViewText(R.id.ffw_streak, String.valueOf(streak));
        /* the user's accent colour on the timers, the Done set tick and the main button */
        int acc = FlowfitNotif.accent(st), ink = FlowfitNotif.ink(acc);
        v.setTextColor(R.id.ffw_timer, acc);
        v.setTextColor(R.id.ffw_rest, acc);
        v.setTextColor(R.id.ffw_btn, ink);
        v.setTextColor(R.id.ff_ticktxt, ink);
        v.setInt(R.id.ff_tickic, "setColorFilter", ink);
        FlowfitNotif.tintBg(v, R.id.ffw_btn, acc);
        v.setViewVisibility(R.id.ffw_fire, streak > 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_streak, streak > 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_dot, streak > 0 && active ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_timer, active ? View.VISIBLE : View.GONE);
        if (active) v.setChronometer(R.id.ffw_timer, SystemClock.elapsedRealtime() - (now - started), null, !st.optBoolean("paused"));
        v.setViewVisibility(R.id.ffw_rest, resting ? View.VISIBLE : View.GONE);
        if (resting) {
            v.setChronometer(R.id.ffw_rest, SystemClock.elapsedRealtime() + (restEnd - now), null, true);
            if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.ffw_rest, true);
        }
        boolean training = active && cur != null;
        v.setViewVisibility(R.id.ff_steps, training ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_prev, training ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_next, training ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_restrow, resting ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ff_tick, training && !resting ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ffw_btn, View.GONE);

        if (training) {
            v.setTextViewText(R.id.ffw_eyebrow, (st.optBoolean("paused") ? "Paused · " : "") + st.optString("day", "Workout"));
            v.setTextViewText(R.id.ffw_title, cur.optString("ex"));
            v.setTextViewText(R.id.ffw_sub, resting ? "Rest" : cur.optString("set"));
            FlowfitNotif.steppers(c, v, cur, 50);
            v.setOnClickPendingIntent(R.id.ffw_prev, FlowfitNotif.action(c, ActionReceiver.EX_PREV, 60));
            v.setOnClickPendingIntent(R.id.ffw_next, FlowfitNotif.action(c, ActionReceiver.EX_NEXT, 61));
            v.setOnClickPendingIntent(R.id.ffw_plus, FlowfitNotif.action(c, ActionReceiver.PLUS, 62));
            v.setOnClickPendingIntent(R.id.ffw_skip, FlowfitNotif.action(c, ActionReceiver.SKIP, 63));
        } else if (active) {
            v.setTextViewText(R.id.ffw_eyebrow, st.optString("day", "Workout"));
            v.setTextViewText(R.id.ffw_title, "All sets done");
            v.setTextViewText(R.id.ffw_sub, "Open Flowfit to save your workout");
            v.setViewVisibility(R.id.ffw_btn, View.VISIBLE);
            v.setTextViewText(R.id.ffw_btn, "Finish");
            v.setOnClickPendingIntent(R.id.ffw_btn, open(c, null, 41));
        } else if (today != null && today.optInt("n", 0) > 0) {
            v.setTextViewText(R.id.ffw_eyebrow, "Today · Day " + today.optInt("day", 1));
            v.setTextViewText(R.id.ffw_title, today.optString("name", "Workout"));
            v.setTextViewText(R.id.ffw_sub, today.optInt("n") + " exercises · ~" + today.optInt("mins", 45) + " min");
            v.setViewVisibility(R.id.ffw_btn, View.VISIBLE);
            v.setTextViewText(R.id.ffw_btn, "Start workout");
            v.setOnClickPendingIntent(R.id.ffw_btn, open(c, "start", 42));
        } else {
            v.setTextViewText(R.id.ffw_eyebrow, "Today");
            v.setTextViewText(R.id.ffw_title, today != null ? today.optString("sub", "Rest day") : "Flowfit");
            v.setTextViewText(R.id.ffw_sub, "");
        }
        return v;
    }
}
