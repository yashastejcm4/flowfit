package com.yash.flowfit;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

// Copied over the generated MainActivity by CI (scripts/android-native.py).
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(FlowfitNative.class);
        super.onCreate(savedInstanceState);
        keepGo(getIntent());
        // No grey scrollbar line on the right edge, and no stretch glow at the ends of a list
        try {
            WebView wv = getBridge().getWebView();
            wv.setVerticalScrollBarEnabled(false);
            wv.setHorizontalScrollBarEnabled(false);
            wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
        } catch (Exception ignored) { }
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); keepGo(i); }
    /* a widget button that opens the app with a job to do (e.g. "start") */
    private void keepGo(Intent i) { if (i != null && i.hasExtra("ff_go")) { FlowfitNative.launchGo = i.getStringExtra("ff_go"); i.removeExtra("ff_go"); } }
    @Override public void onResume() { super.onResume(); FlowfitNative.inForeground = true; FlowfitNative.applyBars(this); }
    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) FlowfitNative.applyBars(this); }
    @Override public void onPause() { FlowfitNative.inForeground = false; super.onPause(); }
}
