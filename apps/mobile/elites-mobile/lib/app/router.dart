import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

const mobileBrand = 'ELITES';
const mobileTabNames = ["Home", "Courses", "Mentors", "Sessions", "Profile"];
const mobileTabIcons = [Icons.school_outlined,Icons.menu_book_outlined,Icons.people_outline,Icons.calendar_month_outlined,Icons.person_outline];

final appRouter = GoRouter(initialLocation: '/', routes: [
  GoRoute(path: '/', builder: (context, state) => const MobileHomeScreen()),
  GoRoute(path: '/post/:id', builder: (context, state) => PlaceholderScreen(title: 'Post ${state.pathParameters['id']}')),
]);

class MobileHomeScreen extends StatefulWidget { const MobileHomeScreen({super.key}); @override State<MobileHomeScreen> createState() => _MobileHomeScreenState(); }
class _MobileHomeScreenState extends State<MobileHomeScreen> { int index=0; @override Widget build(BuildContext context) { final tabs = mobileTabNames; return Scaffold(appBar: AppBar(title: Text(mobileBrand), actions:[IconButton(onPressed: (){}, icon: const Icon(Icons.notifications_none))]), body: SafeArea(child: Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children:[Icon(mobileTabIcons[index],size:42,color:Theme.of(context).colorScheme.primary),const SizedBox(height:16),Text(tabs[index],style:Theme.of(context).textTheme.headlineMedium),const SizedBox(height:8),const Text('Your account-connected workspace will appear here.')]))), bottomNavigationBar: NavigationBar(selectedIndex:index,onDestinationSelected:(v)=>setState(()=>index=v),destinations:[for(var i=0;i<tabs.length;i++)NavigationDestination(icon:Icon(mobileTabIcons[i]),label:tabs[i]) ])); }}

class PlaceholderScreen extends StatelessWidget { const PlaceholderScreen({super.key,required this.title}); final String title; @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:Text(title)),body:const Center(child:Text('Load this view from the EL VERSE Go API.'))); }
