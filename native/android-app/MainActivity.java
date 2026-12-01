package com.yash.flowfit;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

// Copied over the generated MainActivity by CI (see .github/workflows/main.yml).
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // No grey scrollbar line on the right edge, and no stretch glow at the ends of a list
        try {
            WebView wv = getBridge().getWebView();
            wv.setVerticalScrollBarEnabled(false);
            wv.setHorizontalScrollBarEnabled(false);
            wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
        } catch (Exception ignored) { }
    }
}
