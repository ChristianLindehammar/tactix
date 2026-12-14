# TODO

## Rolling out the lifetime purchase (2.3.0)

Started 2026-11-23. Android 2.3.0 (60) is in production. iOS 2.3.0 (42) and `coachmate_premium_lifetime`
were submitted for review the same day.

- [x] iOS: once Apple approves 2.3.0 and the in-app purchase, release the version in App Store Connect if it
      doesn't release itself. The in-app purchase is approved; 2.4.0 has been live since 2026-12-03.
- [ ] Check the lifetime purchase in the live iOS app (the price shows and buying unlocks the exercises).
- [x] RevenueCat: removed the Monthly and Yearly packages from the `default` offering on 2026-11-27; only
      Lifetime is left. App versions before 2.3.0 now show a paywall with no plans and a greyed-out button
      until the coach updates; restoring a purchase still works there.
- [ ] Keep the old subscription products (`coachmate_premium_monthly`, `coachmate_premium_annual`) attached to
      the `premium` entitlement, so coaches with a subscription keep access while it runs. Detach them only once
      no active subscribers are left. On 2026-11-27 there was one: a Play Yearly trial started 2026-11-23 from
      app 2.2.1, converting around 2026-12-07 (RevenueCat › Customers › Active subscribers).
- [ ] Optionally stop selling the Play subscriptions in Play Console when the packages are gone. The App Store
      ones were never submitted, so there's nothing to do there.
- [ ] Have someone who speaks Finnish read the fi-FI texts: the in-app purchase title and description
      (`scripts/create_lifetime_product.rb`) and the 2.3.0 release notes.
- [ ] Optionally refresh `fastlane/promotional-text.txt` to mention the one-time purchase, then run
      `bundle exec fastlane ios promotional_text`.

## Counting the steps towards buying (2.4.1)

Added 2026-12-11. No coach had bought the lifetime purchase after 2.5 weeks, and nothing showed where they stop.
The app now sends anonymous counts to `POST /events`; read them with `backend/scripts/funnel.py [days] [--daily]`.

- [x] Deploy the backend and run its migrations (`010_event_counts.sql`) before an app that sends counts is out.
      Done 2026-12-14; `/health` answered ok afterwards.
- [x] Publish the updated `privacy-policy.html` to lindehammar-konsult.se (done 2026-12-14; old copy kept as `privacy-policy.html.bak-20261214`).
- [x] App Store privacy label and Google Play Data safety (done 2026-12-14). Both had said "no data collected";
      now they match the privacy policy: email, user ID, purchase history and user content (app functionality,
      linked), and product interaction / app interactions (analytics; not linked on the App Store). Play: nothing
      shared, encrypted in transit, account deletion link points to the privacy policy. The Play change is saved and
      waits in the publishing overview, to go to review with 2.4.1.
- [ ] Release 2.4.1, then read the funnel after 2–3 weeks to decide between selling before sign-in, changing
      the sales page, or the price.

## RevenueCat on iOS: CocoaPods to Swift Package Manager

Noted 2026-11-26. CocoaPods' public repository goes read-only on 2026-12-02, so RevenueCat stops publishing
iOS SDK updates there. `react-native-purchases` 12 is the first version that needs SPM. RevenueCat
recommends that Expo apps stay on v11 with CocoaPods until Expo's SPM support leaves preview. Nothing breaks
in the meantime: builds on v11 keep working, and `^11.0.4` won't move to 12 on its own.

- [ ] Watch https://rev.cat/react-native-spm-migration until it has a tested migration path for Expo apps.
- [ ] Then upgrade to `react-native-purchases` 12 and move iOS to SPM. `ios/` is generated, so this probably
      goes through an Expo config plugin rather than edits to the Podfile.
- [ ] Do this sooner if we need a RevenueCat fix or feature that only comes in v12.
