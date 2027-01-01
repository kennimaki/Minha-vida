package br.app.minhapratica;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

/** Uma tela com a página do app, que vem inteira de assets/. Nada sai do aparelho. */
public class Principal extends Activity {
    static final String BASE = "https://appassets.androidplatform.net/";
    static final int SALVAR = 1, ESCOLHER = 2;
    WebView web;
    byte[] paraSalvar;
    ValueCallback<Uri[]> escolha;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x15, 0x1c, 0x42));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(Math.min(s.getTextZoom(), 115));
        web.addJavascriptInterface(new Ponte(), "Aparelho");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return recurso(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(BASE);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = c;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(i, ESCOLHER);
                } catch (ActivityNotFoundException e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(BASE + "index.html");
    }

    /** Só existe o que está em assets/; qualquer outro endereço responde 404. */
    WebResourceResponse recurso(Uri u) {
        String nome = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
        if (u.toString().startsWith(BASE) && !nome.contains("..")) {
            String tipo = nome.endsWith(".html") ? "text/html" : nome.endsWith(".js") ? "text/javascript"
                    : nome.endsWith(".css") ? "text/css" : "font/woff2";
            try {
                return new WebResourceResponse(tipo, tipo.startsWith("text") ? "utf-8" : null, getAssets().open(nome));
            } catch (IOException e) {
                // cai no 404 abaixo
            }
        }
        WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(404, "Not Found");
        return r;
    }

    @Override
    protected void onActivityResult(int pedido, int ok, Intent dados) {
        Uri u = ok == RESULT_OK && dados != null ? dados.getData() : null;
        if (pedido == ESCOLHER && escolha != null) {
            escolha.onReceiveValue(u == null ? null : new Uri[] {u});
            escolha = null;
        } else if (pedido == SALVAR) {
            String r = "declined";
            if (u != null && paraSalvar != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) {
                    o.write(paraSalvar);
                    r = "";
                } catch (IOException | RuntimeException e) {
                    r = "unavailable";
                }
            } else if (u != null) {
                r = "unavailable";
            }
            paraSalvar = null;
            web.evaluateJavascript("aparelhoSalvou('" + r + "')", null);
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.voltar?voltar():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) moveTaskToBack(true);
            }
        });
    }

    SharedPreferences cofre() {
        return getSharedPreferences("dados", Context.MODE_PRIVATE);
    }

    class Ponte {
        /** Cópia de tudo que a página guarda, gravada na hora em arquivo do aplicativo. */
        @JavascriptInterface
        public void guarda(String k, String v) {
            cofre().edit().putString(k, v).commit();
        }

        @JavascriptInterface
        public String tudo() {
            JSONObject o = new JSONObject();
            try {
                for (Map.Entry<String, ?> e : cofre().getAll().entrySet()) o.put(e.getKey(), e.getValue());
            } catch (JSONException e) {
                return "{}";
            }
            return o.toString();
        }

        @JavascriptInterface
        public void salva(final String nome, final String base64) {
            final byte[] d = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    paraSalvar = d;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType(nome.endsWith(".pdf") ? "application/pdf" : "text/csv");
                    i.putExtra(Intent.EXTRA_TITLE, nome);
                    try {
                        startActivityForResult(i, SALVAR);
                    } catch (ActivityNotFoundException e) {
                        paraSalvar = null;
                        web.evaluateJavascript("aparelhoSalvou('unavailable')", null);
                    }
                }
            });
        }

        /** Barras do sistema na cor do tema. */
        @JavascriptInterface
        public void cores(final int topo, final boolean topoClaro, final int base) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    getWindow().setStatusBarColor(0xff000000 | topo);
                    getWindow().setNavigationBarColor(0xff000000 | base);
                    getWindow().getDecorView().setSystemUiVisibility(topoClaro ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0);
                }
            });
        }
    }
}
