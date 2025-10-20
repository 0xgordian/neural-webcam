import requests
import base64

# Test the Flask API
def test_api():
    # Create a simple test image (1x1 pixel PNG in base64)
    test_image_b64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

    url = "http://localhost:5001/classify"
    headers = {"Content-Type": "application/json"}
    data = {"image": test_image_b64}

    try:
        response = requests.post(url, json=data, headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except requests.exceptions.RequestException as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()