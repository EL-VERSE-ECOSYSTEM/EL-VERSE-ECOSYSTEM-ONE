import 'package:supabase_flutter/supabase_flutter.dart';

class PrivateChannels { PrivateChannels(this.client); final SupabaseClient client; RealtimeChannel watch(String topic,void Function(Map<String,dynamic>) onEvent){final channel=client.channel(topic,opts:const RealtimeChannelConfig(private:true));channel.onBroadcast(event:'mutation',callback:(payload)=>onEvent(payload)).subscribe();return channel;} Future<void> close(RealtimeChannel channel)=>client.removeChannel(channel); }
