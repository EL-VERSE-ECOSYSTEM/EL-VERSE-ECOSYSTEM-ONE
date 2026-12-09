import 'package:supabase_flutter/supabase_flutter.dart';

class SessionRepository { SessionRepository(this.client); final SupabaseClient client; Stream<AuthState> get authChanges=>client.auth.onAuthStateChange; Future<AuthResponse> signIn(String email,String password)=>client.auth.signInWithPassword(email:email,password:password); Future<void> signOut()=>client.auth.signOut(); }
