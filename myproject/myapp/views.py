import requests
from django.shortcuts import render
from django.http import JsonResponse

def get_wordle_answer(request):
    url = "https://wordle.geek-tech.group/api/wordle/2024-10-01"
    response = requests.get(url)

    if response.status_code == 200:
        data = response.json()
        return JsonResponse(data)
    else:
        return JsonResponse({'error': '没东西'}, status=500)

def home(request):
    return render(request, 'main.html')
