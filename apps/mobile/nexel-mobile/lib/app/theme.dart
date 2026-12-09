import 'package:flutter/material.dart';

const armName = 'NEXEL';
const armCode = 'nexel';
const armSeed = Color(0xFFEC4899);

ThemeData buildArmTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: armSeed, brightness: Brightness.dark);
  return ThemeData(useMaterial3: true, colorScheme: scheme, scaffoldBackgroundColor: const Color(0xFF08090E), appBarTheme: const AppBarTheme(backgroundColor: Color(0xFF08090E), surfaceTintColor: Colors.transparent));
}
