---
outline: shallow
order: 6
title: RTK
---
# Manage RTK

RTK-specific controls are available for RTK-capable devices.

Open the RTK dialog from the device row actions to view and modify RTK settings by clicking the <i class="eva eva-star-outline" style="color: #fc7c3d; font-size: 1.5em;"></i>.

The settings can be used to configure both rover and base station modes.

## General

### Group

Selected by the user.
Any number 0 - 250.

All devices assigned the same group number will only connect to a Base unit with the same group number.
This prevents cross communication between groups.
This is useful when you have more than one group working close to each other.

Each group will be connected to their own Base unit.
Ensure each group is labelled with the corresponding number.

### NTRIP Settings

Input these configuration settings as per the supplier and setup.

This is compulsory for a high level of accuracy.

## Base mode

### Fixed Position

Use Fixed Position when you know the surveyed coordinates of the base station’s GNSS antenna. Keep the antenna stationary while the base station is in use.

1. In **Devices**, open the device’s row actions and select **RTK Settings**.
2. On the **Settings** tab, find **Base Station Settings** and turn on **Base mode with Fixed Position**.
3. Enter the antenna’s **Latitude** and **Longitude** in signed decimal degrees. Use negative values for south and west. Enter its ellipsoidal height in whole metres in **Altitude (m)**.
4. Click **Save**. Reopen **RTK Settings** to confirm that all three saved values appear.

![](https://upload.r2.lb.chasm.cloud/2025/10/imgur/URMQxLP.png)

If you turn Fixed Position off and back on before saving, the coordinates reappear. To clear the saved coordinates, turn Fixed Position off and click **Save**. The next time you enable it, the form shows setup defaults. Replace those defaults with the surveyed coordinates before saving.

If **Base Station Settings** is missing for an RH2, select **Base Station** from the handset menu, arm the handset, and let it connect and report a position. Then reopen **RTK Settings** in the Admin Portal.

### Survey

Survey mode allows the base station to determine its own position.

## Rover

![](https://upload.r2.lb.chasm.cloud/2025/10/imgur/QP5Im8F.png)
