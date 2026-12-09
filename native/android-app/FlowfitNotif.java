package com.yash.flowfit;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONObject;

/* The live workout notification: the timer is a system Chronometer, so it keeps time with the screen off and costs no battery. */
final class FlowfitNotif {
    static final int ID_LIVE = 7101, ID_REST = 7102, ID_DONE = 7103;
    static final String CH_LIVE = "ff_workout", CH_REST = "ff_rest", CH_DONE = "ff_done";
    static final int LIME = 0xFFDCF25B;

    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel("ff_live") != null) nm.deleteNotificationChannel("ff_live");
        if (nm.getNotificationChannel(CH_LIVE) != null) return;
        NotificationChannel live = new NotificationChannel(CH_LIVE, "Workout in progress", NotificationManager.IMPORTANCE_DEFAULT);
        live.setSound(null, null);
        live.enableVibration(false);
        live.setDescription("Timer, current set and quick buttons while you train");
        live.setShowBadge(false);
        NotificationChannel rest = new NotificationChannel(CH_REST, "Rest over", NotificationManager.IMPORTANCE_HIGH);
        rest.setDescription("A short buzz when your rest ends");
        rest.enableVibration(true);
        rest.setVibrationPattern(new long[]{0, 80, 60, 80});
        NotificationChannel done = new NotificationChannel(CH_DONE, "Workout saved", NotificationManager.IMPORTANCE_DEFAULT);
        nm.createNotificationChannel(live);
        nm.createNotificationChannel(rest);
        nm.createNotificationChannel(done);
    }

    static PendingIntent openApp(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static PendingIntent action(Context c, String a, int req) {
        Intent i = new Intent(c, ActionReceiver.class);
        i.setAction(a);
        return PendingIntent.getBroadcast(c, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static String setLine(JSONObject s) {
        if (s == null) return "";
        return s.optString("ex") + " · " + s.optString("set") + " · " + s.optString("w") + " × " + s.optInt("r");
    }

    static void show(Context c, JSONObject st) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        if (!st.optBoolean("active")) { nm.cancel(ID_LIVE); return; }
        channels(c);
        long now = System.currentTimeMillis(), restEnd = st.optLong("restEnd", 0), started = st.optLong("started", now);
        boolean resting = restEnd > now;
        JSONObject cur = st.optJSONObject("cur");
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.ff_notif);
        RemoteViews sm = new RemoteViews(c.getPackageName(), R.layout.ff_notif_small);
        if (resting) {
            rv.setChronometer(R.id.ff_timer, SystemClock.elapsedRealtime() + (restEnd - now), null, true);
            if (Build.VERSION.SDK_INT >= 24) rv.setChronometerCountDown(R.id.ff_timer, true);
            rv.setTextViewText(R.id.ff_label, "Rest");
            rv.setTextViewText(R.id.ff_line1, cur != null ? "Next: " + setLine(cur) : "Rest");
        } else {
            rv.setChronometer(R.id.ff_timer, SystemClock.elapsedRealtime() - (now - started), null, true);
            if (Build.VERSION.SDK_INT >= 24) rv.setChronometerCountDown(R.id.ff_timer, false);
            rv.setTextViewText(R.id.ff_label, st.optString("day", "Workout"));
            rv.setTextViewText(R.id.ff_line1, cur != null ? setLine(cur) : "All sets done. Open Flowfit to finish");
        }
        long base = resting ? SystemClock.elapsedRealtime() + (restEnd - now) : SystemClock.elapsedRealtime() - (now - started);
        sm.setChronometer(R.id.ff_timer, base, null, true);
        if (Build.VERSION.SDK_INT >= 24) sm.setChronometerCountDown(R.id.ff_timer, resting);
        sm.setTextViewText(R.id.ff_line1, resting ? (cur != null ? "Rest · next " + cur.optString("ex") : "Rest")
            : (cur != null ? cur.optString("ex") + " · " + cur.optString("set") : st.optString("day", "Workout")));
        String note = st.optString("note", "");
        rv.setTextViewText(R.id.ff_line2, note);
        rv.setViewVisibility(R.id.ff_line2, note.isEmpty() ? android.view.View.GONE : android.view.View.VISIBLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_LIVE)
            .setSmallIcon(R.drawable.ic_stat_flowfit)
            .setColor(LIME)
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setCustomContentView(sm)
            .setCustomBigContentView(rv)
            .setContentTitle(st.optString("day", "Workout"))
            .setContentText(resting ? "Rest" : (cur != null ? setLine(cur) : ""))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setShowWhen(false)
            .setCategory("stopwatch")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
        if (resting) {
            b.addAction(0, "+15s", action(c, ActionReceiver.PLUS, 11));
            b.addAction(0, "Skip rest", action(c, ActionReceiver.SKIP, 12));
        } else if (cur != null) {
            b.addAction(0, "Done set", action(c, ActionReceiver.DONE, 10));
        }
        try { nm.notify(ID_LIVE, b.build()); } catch (SecurityException ignored) { }
    }

    static void restOverAlert(Context c, JSONObject st) {
        channels(c);
        JSONObject cur = st.optJSONObject("cur");
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_REST)
            .setSmallIcon(R.drawable.ic_stat_flowfit)
            .setColor(LIME)
            .setContentTitle("Rest over")
            .setContentText(cur != null ? setLine(cur) : "Next set")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setTimeoutAfter(15000)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openApp(c));
        try { NotificationManagerCompat.from(c).notify(ID_REST, b.build()); } catch (SecurityException ignored) { }
    }

    static void summary(Context c, String title, String text) {
        channels(c);
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        nm.cancel(ID_LIVE);
        nm.cancel(ID_REST);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_DONE)
            .setSmallIcon(R.drawable.ic_stat_flowfit)
            .setColor(LIME)
            .setContentTitle(title)
            .setContentText(text)
            .setAutoCancel(true)
            .setContentIntent(openApp(c));
        try { nm.notify(ID_DONE, b.build()); } catch (SecurityException ignored) { }
    }

    /* fire REST_OVER at the end of rest (exact when the phone allows it) */
    static void scheduleRest(Context c, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = action(c, ActionReceiver.REST_OVER, 13);
        am.cancel(pi);
        if (at <= System.currentTimeMillis()) return;
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) { am.set(AlarmManager.RTC_WAKEUP, at, pi); }
    }
}
