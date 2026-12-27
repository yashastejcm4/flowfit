package com.yash.flowfit;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.res.ColorStateList;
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

    /* the accent colour the user picked in Settings (sent with the live state); lime by default */
    static int accent(JSONObject st) {
        String h = st == null ? "" : st.optString("accent", "");
        try { if (h.length() == 7 && h.charAt(0) == '#') return 0xFF000000 | Integer.parseInt(h.substring(1), 16); } catch (Exception ignored) { }
        return LIME;
    }
    static double lum(int c) {
        double[] v = { (c >> 16 & 255) / 255.0, (c >> 8 & 255) / 255.0, (c & 255) / 255.0 };
        for (int i = 0; i < 3; i++) v[i] = v[i] <= .03928 ? v[i] / 12.92 : Math.pow((v[i] + .055) / 1.055, 2.4);
        return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
    }
    /* text on the accent: white when it reads well enough for bold labels, else near-black (same rule as the app) */
    static int ink(int c) { return 1.05 / (lum(c) + .05) >= 3 ? 0xFFFFFFFF : 0xFF0F0F0F; }
    /* recolour a shape background; older Android keeps the default lime from the drawable */
    static void tintBg(RemoteViews v, int id, int color) {
        if (Build.VERSION.SDK_INT >= 31) v.setColorStateList(id, "setBackgroundTintList", ColorStateList.valueOf(color));
    }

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
    static String num(double v) { return v == Math.floor(v) ? String.valueOf((long) v) : String.valueOf(Math.round(v * 10) / 10.0); }
    static String weight(JSONObject s) { return num(s.optDouble("wv", 0)) + " " + s.optString("unit", "kg"); }
    static String setLine(JSONObject s) {
        if (s == null) return "";
        return s.optString("ex") + " · " + s.optString("set") + " · " + weight(s) + " × " + s.optInt("r");
    }
    /* the − value + rows and the tick, shared by the expanded notification and the widget */
    static void steppers(Context c, RemoteViews v, JSONObject cur, int base) {
        v.setTextViewText(R.id.ff_wv, weight(cur));
        v.setTextViewText(R.id.ff_rv, cur.optInt("r") + " reps");
        v.setOnClickPendingIntent(R.id.ff_wdn, action(c, ActionReceiver.W_DN, base + 1));
        v.setOnClickPendingIntent(R.id.ff_wup, action(c, ActionReceiver.W_UP, base + 2));
        v.setOnClickPendingIntent(R.id.ff_rdn, action(c, ActionReceiver.R_DN, base + 3));
        v.setOnClickPendingIntent(R.id.ff_rup, action(c, ActionReceiver.R_UP, base + 4));
        v.setOnClickPendingIntent(R.id.ff_tick, action(c, ActionReceiver.DONE, base + 5));
        tintBg(v, R.id.ff_tick, accent(FlowfitStore.state(c)));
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
        long base = resting ? SystemClock.elapsedRealtime() + (restEnd - now) : SystemClock.elapsedRealtime() - (now - started);
        for (RemoteViews x : new RemoteViews[]{sm, rv}) {
            x.setChronometer(R.id.ff_timer, base, null, !st.optBoolean("paused"));
            if (Build.VERSION.SDK_INT >= 24) x.setChronometerCountDown(R.id.ff_timer, resting);
        }
        String one = cur == null ? "All sets done. Open Flowfit to finish"
            : (resting ? "Rest · next " : "") + cur.optString("ex") + " · " + cur.optString("set").replace(" of ", "/") + " · " + weight(cur) + " × " + cur.optInt("r");
        sm.setTextViewText(R.id.ff_line1, one);
        rv.setTextViewText(R.id.ff_label, st.optBoolean("paused") ? "Paused · " + st.optString("day", "Workout") : resting ? "Rest" : st.optString("day", "Workout"));
        if (cur != null) {
            rv.setTextViewText(R.id.ff_ex, cur.optString("ex"));
            rv.setTextViewText(R.id.ff_set, (resting ? "Next · " : "") + cur.optString("set"));
            rv.setViewVisibility(R.id.ff_steps, android.view.View.VISIBLE);
            steppers(c, rv, cur, 30);
            rv.setInt(R.id.ff_tick, "setColorFilter", ink(accent(st)));
        } else {
            rv.setTextViewText(R.id.ff_ex, "All sets done");
            rv.setTextViewText(R.id.ff_set, "Open Flowfit to finish");
            rv.setViewVisibility(R.id.ff_steps, android.view.View.GONE);
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_LIVE)
            .setSmallIcon(R.drawable.ic_stat_flowfit)
            .setColor(accent(st))
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setCustomContentView(sm)
            .setCustomBigContentView(rv)
            .setContentTitle(st.optString("day", "Workout"))
            .setContentText(cur != null ? setLine(cur) : "")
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
        }
        try { nm.notify(ID_LIVE, b.build()); } catch (SecurityException ignored) { }
    }

    static void restOverAlert(Context c, JSONObject st) {
        channels(c);
        JSONObject cur = st.optJSONObject("cur");
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_REST)
            .setSmallIcon(R.drawable.ic_stat_flowfit)
            .setColor(accent(st))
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
            .setColor(accent(FlowfitStore.state(c)))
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
