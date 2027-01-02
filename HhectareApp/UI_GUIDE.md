# Hhectare UI guide

Start at [App.tsx](App.tsx). [AppNavigator](src/navigation/AppNavigator.tsx) renders routes and [routes.ts](src/navigation/routes.ts) defines the tabs for each role.

Open the screen to edit layout or behaviour. Its matching .styles.ts file is in the same folder. Login steps share UnifiedLoginScreen.styles.ts.

| Area | Screens and components |
| --- | --- |
| Login and registration | [UnifiedLoginScreen](src/screens/auth/UnifiedLoginScreen.tsx), [authValidation](src/screens/auth/authValidation.ts), [IdentifierStep](src/screens/auth/IdentifierStep.tsx), [LoginRequiredModal](src/screens/auth/LoginRequiredModal.tsx), [OtpStep](src/screens/auth/OtpStep.tsx), [PasswordStep](src/screens/auth/PasswordStep.tsx), [RegisterStep](src/screens/auth/RegisterStep.tsx), [Optional photo picker](src/screens/auth/ProfilePhotoPicker.tsx), [Profile avatar](src/components/ui/ProfileAvatar.tsx), [ResetPasswordStep](src/screens/auth/ResetPasswordStep.tsx) |
| Buyer home | [BuyerHomeScreen](src/screens/buyer/home/BuyerHomeScreen.tsx), [Search artwork](src/screens/buyer/home/FieldLines.tsx), [Home header and side menu](src/components/layout/HomeHeader.tsx) |
| Explore and filters | [FiltersScreen](src/screens/buyer/search/FiltersScreen.tsx), [SearchResultsScreen](src/screens/buyer/search/SearchResultsScreen.tsx), [filterProperties](src/screens/buyer/search/filterProperties.ts), [priceRange](src/screens/buyer/search/priceRange.ts), [PriceRangeControl](src/screens/buyer/search/PriceRangeControl.tsx) |
| Land details | [LandDetailsScreen](src/screens/buyer/details/LandDetailsScreen.tsx) |
| Saved land | [SavedScreen](src/screens/buyer/saved/SavedScreen.tsx) |
| Buyer feedback | [ListingNotice](src/screens/buyer/shared/ListingNotice.tsx) |
| Seller dashboard | [SellerDashboardScreen](src/screens/seller/dashboard/SellerDashboardScreen.tsx) |
| Add land and preview | [AddLandScreen](src/screens/seller/add-land/AddLandScreen.tsx), [PreviewListingScreen](src/screens/seller/add-land/PreviewListingScreen.tsx) |
| Seller listings | [ListingDetailsScreen](src/screens/seller/listings/ListingDetailsScreen.tsx), [ListingsScreen](src/screens/seller/listings/ListingsScreen.tsx) |
| Plans | [SubscriptionPlansScreen](src/screens/seller/plans/SubscriptionPlansScreen.tsx) |
| KYC | [SellerKycScreen](src/screens/seller/verification/SellerKycScreen.tsx) |
| Enquiries and chat | [EnquiriesScreen](src/screens/common/enquiries/EnquiriesScreen.tsx), [EnquiryDetailScreen](src/screens/common/enquiries/EnquiryDetailScreen.tsx), [EnquiryChat](src/screens/common/enquiries/EnquiryChat.tsx), [EnquiryIllustration](src/screens/common/enquiries/EnquiryIllustration.tsx) |
| Account | [ProfileScreen](src/screens/common/profile/ProfileScreen.tsx) |
| Help | [HelpScreen](src/screens/common/help/HelpScreen.tsx) |
| Notifications | [NotificationsScreen](src/screens/common/notifications/NotificationsScreen.tsx) |
| Startup and status | [SimpleStateScreen](src/screens/common/states/SimpleStateScreen.tsx), [SplashScreen](src/screens/common/states/SplashScreen.tsx) |

## Shared code

- [Page header](src/components/layout/PageHeader.tsx) and [bottom tabs](src/components/layout/BottomTabs.tsx)
- [Property cards](src/components/property/PropertyCard.tsx), [photo and video gallery](src/components/property/PropertyGallery.tsx) and [price formatting](src/components/property/formatPrice.ts)
- [Reusable UI](src/components/ui/index.ts), [icons](src/components/ui/LineIcon.tsx) and [theme](src/theme/)
- [Account session](src/context/AuthContext.tsx), [marketplace state](src/context/MarketplaceContext.tsx) and [API calls](src/services/api/)
- [Data types and land categories](src/types.ts) and [tests](__tests__/)

Keep components used by one feature beside its screen. Put reusable controls in src/components/ui and register new routes in routes.ts and AppNavigator.tsx.
