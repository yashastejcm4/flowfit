#!/usr/bin/env python3
"""Run in CI after `npx cap add android`: copy our native Java and resources in, and add permissions and receivers to the manifest."""
import pathlib, re, shutil
root = pathlib.Path(__file__).resolve().parent.parent
app = root / 'android/app/src/main'
java = app / 'java/com/yash/flowfit'
for f in (root / 'native/android-app').glob('*.java'):
    shutil.copy(f, java / f.name)
for f in (root / 'native/android-res').rglob('*'):
    if f.is_file():
        dst = app / 'res' / f.relative_to(root / 'native/android-res')
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(f, dst)
m = app / 'AndroidManifest.xml'
x = m.read_text()
perms = ['CAMERA', 'POST_NOTIFICATIONS', 'VIBRATE', 'SCHEDULE_EXACT_ALARM', 'RECEIVE_BOOT_COMPLETED', 'WAKE_LOCK']
add = ''.join(f'\n    <uses-permission android:name="android.permission.{p}" />' for p in perms if f'android.permission.{p}"' not in x)
x = x.replace('<uses-permission android:name="android.permission.INTERNET" />', '<uses-permission android:name="android.permission.INTERNET" />' + add, 1)
recv = '''
        <receiver android:name=".ActionReceiver" android:exported="false" />
        <receiver android:name=".FlowfitWidgetSmall" android:exported="false" android:label="Flowfit streak">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ff_widget_small" />
        </receiver>
        <receiver android:name=".FlowfitWidgetMedium" android:exported="false" android:label="Flowfit today">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ff_widget_medium" />
        </receiver>
'''
if 'ActionReceiver' not in x:
    x = re.sub(r'(\s*)</application>', recv + r'\1</application>', x, count=1)
m.write_text(x)
print('native: copied', len(list((root / 'native/android-app').glob('*.java'))), 'java files; permissions added:', add.count('uses-permission'))
