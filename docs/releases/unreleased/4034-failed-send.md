---
issue: 4034
app: gisday
title: The contact form says so when a message could not be sent
testOnDev: |
  | The contact form when mail fails ([#4034](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4034)) | [Contact](https://dev.txgisday.org/contact) | It cannot be made to fail from the page: sending a message normally should still say "Your message has been received!". A failure can be seen only while mailroom or the mail relay is down, and the form then says there was an error and can be sent again |
---

### The contact form says so when a message could not be sent

When the mail service could not send a message, it answered as though it had, and the contact form told the visitor "Your
message has been received!" about a message nobody would get. A failed message is now reported as a failure, by the mail
service and by what calls it, and the form shows its error and can be sent again.
([#4034](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4034))

| Before, for a message that was not sent                                                            | After                                                                                             |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| ![The form says the message has been received](../screenshots/4034-failed-send/before-desktop.png) | ![The form says there was an error sending it](../screenshots/4034-failed-send/after-desktop.png) |
