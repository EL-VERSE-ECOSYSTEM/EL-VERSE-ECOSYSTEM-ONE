import 'package:flutter/material.dart';

const armName = 'ELITES';
const armCode = 'elites';
const armSeed = Color(0xFF8B5CF6);

ThemeData buildArmTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: armSeed, brightness: Brightness.dark);
  return ThemeData(useMaterial3: true, colorScheme: scheme, scaffoldBackgroundColor: const Color(0xFF08090E), appBarTheme: const AppBarTheme(backgroundColor: Color(0xFF08090E), surfaceTintColor: Colors.transparent));
}
