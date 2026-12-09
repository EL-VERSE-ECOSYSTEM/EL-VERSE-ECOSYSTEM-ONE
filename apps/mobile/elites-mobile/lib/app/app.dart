import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'router.dart';
import 'theme.dart';

class ElverseMobileApp extends StatelessWidget { const ElverseMobileApp({super.key}); @override Widget build(BuildContext context)=>MaterialApp.router(title:armName,debugShowCheckedModeBanner:false,theme:buildArmTheme(),routerConfig:appRouter); }
