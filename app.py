from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__, static_folder='.')
CORS(app)

# Language mappings for voice synthesis
LANGUAGE_NAMES = {
    'en-US': 'English (US)',
    'en-GB': 'English (UK)',
    'en-IN': 'English (India)',
    'hi-IN': 'Hindi (हिन्दी)',
    'ta-IN': 'Tamil (தமிழ்)',
    'te-IN': 'Telugu (తెలుగు)',
    'ml-IN': 'Malayalam (മലയാളം)',
    'kn-IN': 'Kannada (ಕನ್ನಡ)',
    'bn-IN': 'Bengali (বাংলা)',
    'gu-IN': 'Gujarati (ગુજરાતી)',
    'mr-IN': 'Marathi (मराठी)',
    'pa-IN': 'Punjabi (ਪੰਜਾਬੀ)',
    'ur-IN': 'Urdu (اردو)',
    'es-ES': 'Spanish (Spain)',
    'es-MX': 'Spanish (Mexico)',
    'fr-FR': 'French',
    'de-DE': 'German',
    'it-IT': 'Italian',
    'pt-BR': 'Portuguese (Brazil)',
    'pt-PT': 'Portuguese (Portugal)',
    'ru-RU': 'Russian',
    'ja-JP': 'Japanese',
    'zh-CN': 'Chinese (Simplified)',
    'zh-TW': 'Chinese (Traditional)',
    'ko-KR': 'Korean',
    'ar-SA': 'Arabic',
    'nl-NL': 'Dutch',
    'pl-PL': 'Polish',
    'tr-TR': 'Turkish',
    'sv-SE': 'Swedish',
    'da-DK': 'Danish',
    'fi-FI': 'Finnish',
    'no-NO': 'Norwegian',
    'cs-CZ': 'Czech',
    'hu-HU': 'Hungarian'
}

# Serve static files
@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

# API endpoint to get available languages
@app.route('/api/languages', methods=['GET'])
def get_languages():
    """Return list of supported languages"""
    return jsonify({
        'success': True,
        'languages': LANGUAGE_NAMES
    })

# API endpoint for text-to-speech
@app.route('/api/tts', methods=['POST'])
def text_to_speech():
    """
    Handle text-to-speech requests
    This endpoint can be extended to use advanced TTS engines like:
    - Google Cloud Text-to-Speech
    - Amazon Polly
    - Microsoft Azure Speech
    - IBM Watson Text to Speech
    """
    try:
        data = request.json
        text = data.get('text', '')
        language = data.get('language', 'en-US')
        gender = data.get('gender', 'female')
        pitch = data.get('pitch', 1.0)
        rate = data.get('rate', 1.0)
        volume = data.get('volume', 1.0)
        
        if not text:
            return jsonify({
                'success': False,
                'error': 'No text provided'
            }), 400
        
        # In a production environment, you would:
        # 1. Use a TTS service API (Google Cloud TTS, Azure, etc.)
        # 2. Generate audio with the specified parameters
        # 3. Return audio file or stream
        
        # For this demo, we return success since the browser's Web Speech API handles TTS
        return jsonify({
            'success': True,
            'message': 'Text-to-speech processing initiated',
            'settings': {
                'text': text,
                'language': language,
                'gender': gender,
                'pitch': pitch,
                'rate': rate,
                'volume': volume
            }
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# API endpoint for speech-to-text
@app.route('/api/stt', methods=['POST'])
def speech_to_text():
    """
    Handle speech-to-text requests
    This endpoint can be extended to use advanced STT engines like:
    - Google Cloud Speech-to-Text
    - Amazon Transcribe
    - Microsoft Azure Speech
    - IBM Watson Speech to Text
    """
    try:
        # In a production environment, you would:
        # 1. Receive audio data from the frontend
        # 2. Use a STT service API to transcribe
        # 3. Return the transcription
        
        data = request.json
        language = data.get('language', 'en-US')
        
        # For this demo, we acknowledge the request
        return jsonify({
            'success': True,
            'message': 'Speech-to-text processing ready',
            'language': language
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# API endpoint for translation
@app.route('/api/translate', methods=['POST'])
def translate_text():
    """
    Translate text between languages
    This can be extended to use services like:
    - Google Cloud Translation API
    - Microsoft Azure Translator
    - DeepL API
    """
    try:
        data = request.json
        text = data.get('text', '')
        source_lang = data.get('source_language', 'en')
        target_lang = data.get('target_language', 'es')
        
        if not text:
            return jsonify({
                'success': False,
                'error': 'No text provided for translation'
            }), 400
        
        # In a production environment, you would use a translation API
        # For this demo, we return the original text with a note
        return jsonify({
            'success': True,
            'original_text': text,
            'translated_text': text,  # Would be actual translation
            'source_language': source_lang,
            'target_language': target_lang,
            'note': 'Translation service would be integrated here'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# API endpoint for voice customization settings
@app.route('/api/voice-settings', methods=['POST'])
def save_voice_settings():
    """Save user voice customization settings"""
    try:
        data = request.json
        
        # In a production environment, you would:
        # 1. Validate the settings
        # 2. Store in a database with user ID
        # 3. Return confirmation
        
        return jsonify({
            'success': True,
            'message': 'Voice settings saved successfully',
            'settings': data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# API endpoint to get voice settings
@app.route('/api/voice-settings', methods=['GET'])
def get_voice_settings():
    """Retrieve user voice customization settings"""
    try:
        # Return default settings
        default_settings = {
            'gender': 'female',
            'pitch': 1.0,
            'rate': 1.0,
            'volume': 1.0
        }
        
        return jsonify({
            'success': True,
            'settings': default_settings
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Check if the API is running"""
    return jsonify({
        'status': 'healthy',
        'message': 'VoiceCraft API is running'
    })

# User authentication endpoint
@app.route('/api/login', methods=['POST'])
def login():
    """Handle user login"""
    try:
        data = request.json
        username = data.get('username', '')
        password = data.get('password', '')
        
        # In a production environment:
        # 1. Validate credentials against database
        # 2. Generate session token/JWT
        # 3. Return token
        
        if username and password:
            return jsonify({
                'success': True,
                'message': 'Login successful',
                'user': {
                    'username': username,
                    'token': 'demo_token_12345'
                }
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Invalid credentials'
            }), 401
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    # Run the Flask app
    print("=" * 60)
    print("SYS Voxora Server Starting...")
    print("=" * 60)
    print("Server running at: http://localhost:5000")
    print("Open your browser and navigate to: http://localhost:5000")
    print("=" * 60)
    app.run(debug=True, host='0.0.0.0', port=5000)