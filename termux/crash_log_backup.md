## Crash Details

**Crash Thread**: `Thread[Thread-2,5,main]`  
**Crash Timestamp**: `2026-12-25 15:38:59.672 UTC`  

**Crash Message**:
```
Unknown package com.termux.api
```


### Stacktrace

```
java.lang.SecurityException: Unknown package com.termux.api
	at android.os.Parcel.createExceptionOrNull(Parcel.java:2377)
	at android.os.Parcel.createException(Parcel.java:2361)
	at android.os.Parcel.readException(Parcel.java:2344)
	at android.os.Parcel.readException(Parcel.java:2286)
	at android.app.INotificationManager$Stub$Proxy.enqueueNotificationWithTag(INotificationManager.java:3185)
	at android.app.NotificationManager.notifyAsUser(NotificationManager.java:584)
	at android.app.NotificationManager.notify(NotificationManager.java:534)
	at android.app.NotificationManager.notify(NotificationManager.java:510)
	at com.termux.app.utils.CrashUtils.sendCrashReportNotification(CrashUtils.java:163)
	at com.termux.app.utils.CrashUtils$1.run(CrashUtils.java:90)

```
##


## Termux App Info

**APP_NAME**: `Termux`  
**PACKAGE_NAME**: `com.termux`  
**VERSION_NAME**: `0.118.3`  
**VERSION_CODE**: `1002`  
**TARGET_SDK**: `28`  
**IS_DEBUGGABLE_BUILD**: `false`  
**SE_PROCESS_CONTEXT**: `u:r:untrusted_app_27:s0:c197,c256,c512,c768`  
**SE_FILE_CONTEXT**: `u:object_r:app_data_file:s0:c197,c256,c512,c768`  
**SE_INFO**: `default:targetSdkVersion=28:complete`  
**APK_RELEASE**: `F-Droid`  
**SIGNING_CERTIFICATE_SHA256_DIGEST**: `228FB2CFE90831C1499EC3CCAF61E96E8E1CE70766B9474672CE427334D41C42`  
##


## Device Info

### Software

**OS_VERSION**: `4.19.127-perf-g2ae493dc41ca`  
**SDK_INT**: `30`  
**RELEASE**: `11`  
**ID**: `RP1A.200720.011`  
**DISPLAY**: `RP1A.200720.011`  
**INCREMENTAL**: `V12.5.9.0.RCDINXM`  
**SECURITY_PATCH**: `2022-09-01`  
**IS_DEBUGGABLE**: `0`  
**IS_TREBLE_ENABLED**: `true`  
**TYPE**: `user`  
**TAGS**: `release-keys`  

### Hardware

**MANUFACTURER**: `Xiaomi`  
**BRAND**: `Redmi`  
**MODEL**: `M2006C3LI`  
**PRODUCT**: `dandelion_in`  
**BOARD**: `dandelion`  
**HARDWARE**: `mt6762`  
**DEVICE**: `dandelion`  
**SUPPORTED_ABIS**: `armeabi-v7a, armeabi`  
**SUPPORTED_32_BIT_ABIS**: `armeabi-v7a, armeabi`  
**SUPPORTED_64_BIT_ABIS**:   
##
