from .serializers import LoginSerializer, RegistrationSerializer
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status

class RegisterView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)
    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        serializer.save()
        return Response(
            {"message": "User registered successfuly."},
            status=status.HTTP_201_CREATED
        )

class LoginView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
            
        return Response(
            serializer.validated_data,
            status=status.HTTP_200_OK,
        )

class UserView(APIView):
    permission_classes = (IsAuthenticated,)
    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "email": user.email,
                "username": user.username
            }
        )