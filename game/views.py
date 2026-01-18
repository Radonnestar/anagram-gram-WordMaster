from django.shortcuts import render
from django.http import JsonResponse
import requests
import json

def home(request):
    return render(request, 'game/home.html')

def game_view(request):
    num_players = request.GET.get('players', 2)
    return render(request, 'game/game.html', {'num_players': num_players})

def validate_word(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        word = data.get('word', '').lower()
        
        # Common words dictionary
        common_words = {
            'am', 'at', 'be', 'by', 'do', 'go', 'he', 'if', 'in', 'is', 'it', 'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we',
            'ace', 'act', 'add', 'age', 'ago', 'aid', 'aim', 'air', 'all', 'and', 'ant', 'any', 'ape', 'arc', 'are', 'ark', 'arm', 'art', 'ash', 'ask', 'ate',
            'bad', 'bag', 'bar', 'bat', 'bay', 'bed', 'bee', 'bet', 'big', 'bin', 'bit', 'bow', 'box', 'boy', 'bud', 'bug', 'bus', 'but', 'buy',
            'cab', 'can', 'cap', 'car', 'cat', 'cob', 'cod', 'cog', 'cop', 'cot', 'cow', 'cry', 'cub', 'cup', 'cut',
            'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim', 'dip', 'doc', 'doe', 'dog', 'dot', 'dry', 'dub', 'dud', 'due', 'dug', 'dye',
            'ear', 'eat', 'eel', 'egg', 'elf', 'elk', 'elm', 'emu', 'end', 'era', 'eve', 'ewe', 'eye',
            'fan', 'far', 'fat', 'fax', 'fed', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'fly', 'foe', 'fog', 'for', 'fox', 'fry', 'fun', 'fur',
            'gab', 'gag', 'gal', 'gap', 'gas', 'gay', 'gel', 'gem', 'get', 'gig', 'gin', 'gnu', 'gob', 'god', 'got', 'gum', 'gun', 'gut', 'guy', 'gym',
            'had', 'ham', 'has', 'hat', 'hay', 'hem', 'hen', 'her', 'hew', 'hex', 'hey', 'hid', 'him', 'hip', 'his', 'hit', 'hob', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hum', 'hut',
            'ice', 'icy', 'ill', 'imp', 'ink', 'inn', 'ion', 'ire', 'irk', 'ivy',
            'jab', 'jag', 'jam', 'jar', 'jaw', 'jay', 'jet', 'jig', 'job', 'jog', 'jot', 'joy', 'jug',
            'keg', 'ken', 'key', 'kid', 'kin', 'kit',
            'lab', 'lac', 'lad', 'lag', 'lap', 'law', 'lax', 'lay', 'lea', 'led', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lot', 'low',
            'mad', 'man', 'map', 'mar', 'mat', 'maw', 'max', 'may', 'men', 'met', 'mid', 'mix', 'mob', 'mom', 'mop', 'mow', 'mud', 'mug', 'mum',
            'nab', 'nag', 'nap', 'nay', 'net', 'new', 'nib', 'nit', 'nod', 'nor', 'not', 'now', 'nub', 'nun', 'nut',
            'oak', 'oar', 'oat', 'odd', 'ode', 'off', 'oft', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owe', 'owl', 'own',
            'pad', 'pal', 'pan', 'pap', 'par', 'pat', 'paw', 'pay', 'pea', 'peg', 'pen', 'pep', 'per', 'pet', 'pew', 'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pow', 'pry', 'pub', 'pug', 'pun', 'pup', 'pus', 'put',
            'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rep', 'rib', 'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'roe', 'rot', 'row', 'rub', 'rug', 'rum', 'run', 'rut', 'rye',
            'sac', 'sad', 'sag', 'sap', 'sat', 'saw', 'sax', 'say', 'sea', 'see', 'set', 'sew', 'sex', 'she', 'shy', 'sin', 'sip', 'sir', 'sis', 'sit', 'six', 'ski', 'sky', 'sly', 'sob', 'sod', 'son', 'sop', 'sot', 'sow', 'sox', 'soy', 'spa', 'spy', 'sty', 'sub', 'sum', 'sun', 'sup',
            'tab', 'tad', 'tag', 'tan', 'tap', 'tar', 'tat', 'tax', 'tea', 'ten', 'the', 'thy', 'tic', 'tie', 'tin', 'tip', 'tit', 'toe', 'ton', 'too', 'top', 'tot', 'tow', 'toy', 'try', 'tub', 'tug', 'tum', 'tun', 'two',
            'ugh', 'ump', 'urn', 'use',
            'van', 'vat', 'vet', 'via', 'vie', 'vow',
            'wad', 'wag', 'war', 'was', 'wax', 'way', 'web', 'wed', 'wee', 'wet', 'who', 'why', 'wig', 'win', 'wit', 'woe', 'wok', 'won', 'woo', 'wow',
            'yak', 'yam', 'yap', 'yaw', 'yea', 'yen', 'yep', 'yes', 'yet', 'yew', 'yin', 'yon', 'you', 'yow',
            'zap', 'zed', 'zen', 'zip', 'zit', 'zoo'
        }
        
        # Check common words first
        if word in common_words:
            return JsonResponse({
                'valid': True,
                'meaning': 'Common English word'
            })
        
        # Try API
        try:
            response = requests.get(f'https://api.dictionaryapi.dev/api/v2/entries/en/{word}', timeout=2)
            if response.status_code == 200:
                data = response.json()
                meaning = data[0]['meanings'][0]['definitions'][0]['definition']
                return JsonResponse({
                    'valid': True,
                    'meaning': meaning
                })
        except:
            pass
        
        return JsonResponse({
            'valid': False,
            'meaning': ''
        })
    
    return JsonResponse({'error': 'Invalid request'}, status=400)