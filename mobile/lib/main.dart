import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'core/env.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Single database: Supabase Postgres ONLY (NO Cloud Firestore).
  if (AppEnv.supabaseUrl.isNotEmpty && AppEnv.supabaseAnonKey.isNotEmpty) {
    await Supabase.initialize(
      url: AppEnv.supabaseUrl,
      anonKey: AppEnv.supabaseAnonKey,
    );
  }

  // Firebase used strictly for App Check, FCM, Crashlytics & Performance.
  if (!kIsWeb) {
    try {
      await Firebase.initializeApp();
      FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
      PlatformDispatcher.instance.onError = (error, stack) {
        FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
        return true;
      };
      await FirebaseAppCheck.instance.activate(
        androidProvider:
            kDebugMode ? AndroidProvider.debug : AndroidProvider.playIntegrity,
        appleProvider:
            kDebugMode ? AppleProvider.debug : AppleProvider.appAttest,
      );
    } catch (e) {
      debugPrint('Firebase bootstrap skipped until native config is added: $e');
    }
  }

  runApp(const RuhaBoutiqueApp());
}

class RuhaBoutiqueApp extends StatelessWidget {
  const RuhaBoutiqueApp({super.key});

  @override
  Widget build(BuildContext context) {
    const ivory = Color(0xFFFAF6F0);
    const espresso = Color(0xFF2B1D17);
    const wine = Color(0xFF5C2630);
    const champagne = Color(0xFFB59264);

    return MaterialApp(
      title: 'RUHA BOUTIQUE',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        scaffoldBackgroundColor: ivory,
        colorScheme: const ColorScheme.light(
          primary: espresso,
          secondary: wine,
          tertiary: champagne,
          surface: ivory,
        ),
        useMaterial3: true,
      ),
      home: const Scaffold(
        body: Center(
          child: Padding(
            padding: EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'RUHA BOUTIQUE',
                  style: TextStyle(
                    fontSize: 28,
                    letterSpacing: 6,
                    color: espresso,
                    fontWeight: FontWeight.w400,
                  ),
                ),
                SizedBox(height: 12),
                Text(
                  'Ready for Supabase catalog, R2 media, and WhatsApp enquiries.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFF665045), fontSize: 14),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
