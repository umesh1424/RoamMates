/**
 * State Components
 *
 * Export all state components for easy importing
 */

// Empty States
export { default as EmptyState } from './EmptyState';
export {
  NoFriendsEmpty,
  NoMessagesEmpty,
  NoBookingsEmpty,
  NoPostsEmpty,
  SearchNoResults,
  NoNotificationsEmpty,
  NoPlansEmpty,
  NoMatchesEmpty,
  NoReviewsEmpty,
  NoPhotosEmpty,
  NoBadgesEmpty,
  NoSavedItemsEmpty,
} from './EmptyStateVariants';

// Error States
export { default as ErrorState } from './ErrorState';
export {
  NetworkError,
  GenericError,
  NotFoundError,
  ServerError,
  PermissionDeniedError,
  TimeoutError,
  MaintenanceError,
  LocationPermissionError,
  CameraPermissionError,
  AgeRestrictedError,
} from './ErrorStateVariants';

// Inline Errors
export {
  FieldError,
  BannerError,
  InlineWarning,
  ApiError,
  ValidationSummary,
} from './InlineError';

// Loading States
export {
  FullScreenLoader,
  InlineLoader,
  LoadingOverlay,
  LoadingMoreFooter,
  RefreshingHeader,
  ContentLoader,
  UploadingProgress,
  ProcessingLoader,
} from './LoadingStates';

// Success States
export {
  SuccessModal,
  InlineSuccess,
  PointsEarned,
  BadgeEarned,
} from './SuccessStates';

// Confirmation Dialogs
export {
  ConfirmationDialog,
  showNativeConfirmation,
  ConfirmationDialogs,
} from './ConfirmationDialog';
