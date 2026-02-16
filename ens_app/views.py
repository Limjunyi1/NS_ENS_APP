from django.shortcuts import render, redirect
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from web3 import Web3
from .models import Friendship
import json
import os

RPC_URLS = [
    'https://1rpc.io/eth',
    'https://rpc.flashbots.net',
    'https://cloudflare-eth.com',
    'https://eth.llamarpc.com',
    'https://rpc.ankr.com/eth',
]

COMMON_TEXT_RECORDS = [
    'email', 'url', 'avatar', 'description', 'notice', 'keywords',
    'com.discord', 'com.github', 'com.reddit', 'com.twitter', 'org.telegram',
    'eth.ens.delegate',
    'com.linkedin', 'com.instagram', 'com.facebook', 'com.youtube', 'com.medium',
    'snapshot', 'location', 'header', 'timezone', 'language', 'cname'
]

def get_w3():
    for url in RPC_URLS:
        try:
            w3 = Web3(Web3.HTTPProvider(url))
            if w3.is_connected():
                print(f"DEBUG: Connected to {url}")
                return w3
        except Exception as e:
            print(f"DEBUG: Failed to connect to {url}: {e}")
    return None

def get_ens_profile(name):
    w3 = get_w3()
    if not w3:
        print("ERROR: Could not connect to any Ethereum node")
        return {"error": "Could not connect to Ethereum node. Please try again later."}

    try:
        if not name.endswith('.eth'):
            name = name + '.eth'
        
        print(f"DEBUG: Resolving {name}...")
        address = w3.ens.address(name)
        print(f"DEBUG: Resolved {name} to {address}")
        
        if not address:
            return {"error": "Name not found or no address set"}

        profile = {
            "name": name,
            "address": address,
            "owner": w3.ens.owner(name),
            "records": {}
        }

        resolver = w3.ens.resolver(name)
        if resolver:
            profile["resolver_address"] = resolver.address
            
            for key in COMMON_TEXT_RECORDS:
                try:
                    value = resolver.functions.text(w3.ens.namehash(name), key).call()
                    if value:
                        display_key = key.replace('com.', '').replace('org.', '').replace('eth.ens.', '')
                        profile["records"][display_key] = value
                except Exception:
                    pass
            
            try:
                ch = resolver.functions.contenthash(w3.ens.namehash(name)).call()
                if ch and ch != b'\x00' * 32 and ch != b'':
                    profile["records"]["content_hash"] = ch.hex()
            except Exception:
                pass
            
        return profile

    except Exception as e:
        print(f"ERROR: {e}")
        return {"error": str(e)}

# ──────────────────────────────────────────────
# Legacy Django template views (kept for backward compatibility)
# ──────────────────────────────────────────────

def index(request):
    if request.method == 'POST':
        input_text = request.POST.get('ens_name')
        if input_text:
            if ',' in input_text or '\n' in input_text:
                request.POST = request.POST.copy()
                request.POST['pairs'] = input_text
                return graph(request)
            else:
                return redirect('profile', name=input_text.strip())
    return render(request, 'ens_app/index.html')

def profile(request, name):
    profile_data = get_ens_profile(name)
    return render(request, 'ens_app/profile.html', {'profile': profile_data, 'name': name})

def graph(request):
    nodes = []
    edges = []
    
    if request.method == 'POST':
        pairs_text = request.POST.get('pairs', '')
        if pairs_text:
            lines = pairs_text.split('\n')
            for line in lines:
                line = line.strip()
                if not line: continue
                line = line.replace('(', '').replace(')', '')
                parts = [p.strip() for p in line.split(',')]
                
                if len(parts) >= 2:
                    source = parts[0]
                    target = parts[1]
                    if not source.endswith('.eth'): source += '.eth'
                    if not target.endswith('.eth'): target += '.eth'
                    Friendship.objects.get_or_create(from_node=source, to_node=target)
    
    friendships = Friendship.objects.all()
    unique_nodes = set()
    
    for f in friendships:
        unique_nodes.add(f.from_node)
        unique_nodes.add(f.to_node)
        edges.append({'from': f.from_node, 'to': f.to_node})
    
    for node in unique_nodes:
        nodes.append({'id': node, 'label': node})
        
    return render(request, 'ens_app/graph.html', {
        'nodes': json.dumps(nodes),
        'edges': json.dumps(edges),
        'edges_list': edges,
        'input_pairs': ''
    })

# ──────────────────────────────────────────────
# JSON API endpoints (for React frontend)
# ──────────────────────────────────────────────

def api_resolve(request, name):
    """Resolve an ENS name and return profile as JSON."""
    profile_data = get_ens_profile(name)
    return JsonResponse(profile_data)

@csrf_exempt
def add_edge(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            from_node = data.get('from')
            to_node = data.get('to')
            
            if not from_node or not to_node:
                return JsonResponse({'error': 'Missing nodes'}, status=400)
                
            from_node = from_node.strip()
            to_node = to_node.strip()
            if not from_node.endswith('.eth'): from_node += '.eth'
            if not to_node.endswith('.eth'): to_node += '.eth'
            
            Friendship.objects.get_or_create(from_node=from_node, to_node=to_node)
            return JsonResponse({'status': 'success', 'from': from_node, 'to': to_node})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Invalid method'}, status=405)

@csrf_exempt
def delete_edge(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            from_node = data.get('from')
            to_node = data.get('to')
            
            if not from_node or not to_node:
                return JsonResponse({'error': 'Missing nodes'}, status=400)
            
            Friendship.objects.filter(from_node=from_node, to_node=to_node).delete()
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Invalid method'}, status=405)

def graph_data(request):
    friendships = Friendship.objects.all()
    nodes = set()
    edges = []
    
    for f in friendships:
        nodes.add(f.from_node)
        nodes.add(f.to_node)
        edges.append({'from': f.from_node, 'to': f.to_node})
    
    nodes_list = [{'id': n, 'label': n} for n in nodes]
    return JsonResponse({'nodes': nodes_list, 'edges': edges})

@csrf_exempt
def api_bulk_add(request):
    """Bulk add edges from text input (pairs per line)."""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            pairs_text = data.get('pairs', '')
            added = []
            
            if pairs_text:
                lines = pairs_text.split('\n')
                for line in lines:
                    line = line.strip()
                    if not line:
                        continue
                    line = line.replace('(', '').replace(')', '')
                    parts = [p.strip() for p in line.split(',')]
                    
                    if len(parts) >= 2:
                        source = parts[0]
                        target = parts[1]
                        if not source.endswith('.eth'): source += '.eth'
                        if not target.endswith('.eth'): target += '.eth'
                        Friendship.objects.get_or_create(from_node=source, to_node=target)
                        added.append({'from': source, 'to': target})
            
            return JsonResponse({'status': 'success', 'added': added})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Invalid method'}, status=405)

# ──────────────────────────────────────────────
# SPA catch-all: serve React index.html
# ──────────────────────────────────────────────

def serve_react(request):
    """Serve the React SPA index.html for all non-API routes in production."""
    index_path = os.path.join(settings.BASE_DIR, 'frontend', 'dist', 'index.html')
    if os.path.exists(index_path):
        with open(index_path, 'r') as f:
            return HttpResponse(f.read(), content_type='text/html')
    # Fallback: if React build doesn't exist, show a simple message
    return HttpResponse(
        '<h1>Frontend not built</h1><p>Run <code>npm run build</code> in the frontend directory.</p>',
        content_type='text/html'
    )
