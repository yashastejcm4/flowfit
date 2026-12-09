package com.yash.flowfit;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;

/* Tell the home-screen widgets to redraw from the latest state. */
final class FlowfitWidgetHook {
    static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            for (Class<?> k : new Class<?>[]{FlowfitWidgetSmall.class, FlowfitWidgetMedium.class}) {
                int[] ids = m.getAppWidgetIds(new ComponentName(c, k));
                if (ids.length == 0) continue;
                Intent i = new Intent(c, k);
                i.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
                i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
                c.sendBroadcast(i);
            }
        } catch (Exception ignored) { }
    }
}
