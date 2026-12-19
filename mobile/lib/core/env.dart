/// Public compile-time configuration passed via:
///   flutter run --dart-define-from-file=.env.local.json
///
/// NEVER put `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, or R2 secrets in Flutter!
class AppEnv {
  static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
  static const supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY');
  static const boutiqueWhatsApp = String.fromEnvironment(
    'BOUTIQUE_WHATSAPP',
    defaultValue: '+919082120216',
  );
  static const r2PublicBaseUrl = String.fromEnvironment('R2_PUBLIC_BASE_URL');

  static String get sanitizedWhatsAppDigits =>
      boutiqueWhatsApp.replaceAll(RegExp(r'\D'), '');
}
