#!/usr/bin/env python3
"""Run in CI after android-native.py. Turns the one Android project into Flowfit Dev or the public Flowfit.
   python3 scripts/android-variant.py dev|public BUILD_NUMBER
   They have different app IDs, so both can be on one phone. Dev keeps com.yash.flowfit, which updates the installs that already exist."""
import pathlib, re, sys
kind, build = sys.argv[1], int(sys.argv[2])
assert kind in ('dev', 'public')
root = pathlib.Path(__file__).resolve().parent.parent / 'android/app'
def sub(path, pairs):
    p = root / path; x = p.read_text()
    for a, b in pairs:
        x, n = re.subn(a, b, x); assert n, (path, a)
    p.write_text(x)
name = 'Flowfit' if kind == 'public' else 'Flowfit Dev'
sub('src/main/res/values/strings.xml', [(r'(name="app_name">)[^<]*', r'\g<1>' + name), (r'(name="title_activity_main">)[^<]*', r'\g<1>' + name)])
if kind == 'public':
    sub('build.gradle', [(r'applicationId "com\.yash\.flowfit"', 'applicationId "com.yash.flowfit.app"'), (r'versionCode 1\b', f'versionCode {build}'), (r'versionName "1\.0"', f'versionName "1.0.{build}"')])
    # the account has the backup, so Android doesn't copy the sign-in to other places
    sub('src/main/AndroidManifest.xml', [(r'android:allowBackup="true"', 'android:allowBackup="false"')])
print('variant:', name)
