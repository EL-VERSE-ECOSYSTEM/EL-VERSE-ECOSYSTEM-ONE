import 'package:dio/dio.dart';

class ElverseApiClient { ElverseApiClient({required String baseUrl,String? accessToken}):dio=Dio(BaseOptions(baseUrl:baseUrl,connectTimeout:const Duration(seconds:15),receiveTimeout:const Duration(seconds:20),headers:{'Accept':'application/json'})){if(accessToken!=null){dio.options.headers['Authorization']='Bearer $accessToken';}} final Dio dio; }
