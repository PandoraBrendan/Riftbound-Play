package com.riftbound.tv;

import android.app.Activity;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ConsoleMessage;
import android.util.Log;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Button;
import android.graphics.Color;
import java.util.Locale;
import java.util.HashSet;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

/** Offline game shell. No network access, external navigation or JavaScript-to-Java bridge. */
public final class MainActivity extends Activity {
    private WebView web;
    private boolean ready;
    private String controllerFamily="";
    private boolean paused;
    private float previousX=0, previousY=0, previousRightX=0, previousRawX=0, previousRawY=0;
    private boolean previousRightCapable=false;
    private final Set<String> held=new HashSet<>();
    private final Map<String,Boolean> sent=new HashMap<>();
    private boolean analogSprint,analogQuests;
    private final boolean[] hat=new boolean[4];
    private final String[] dirs={"left","right","up","down"};
    private static final String GAME="file:///android_asset/index.html";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
        immersive();
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(11,32,37));
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true); // bundled game only
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setBlockNetworkLoads(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onConsoleMessage(ConsoleMessage m){
                if(m.messageLevel()==ConsoleMessage.MessageLevel.ERROR || m.messageLevel()==ConsoleMessage.MessageLevel.WARNING) Log.w("Riftbound",m.message()+" line "+m.lineNumber());
                return super.onConsoleMessage(m);
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail){
                Log.e("Riftbound", "WebView renderer stopped; didCrash="+detail.didCrash()+" priority="+detail.rendererPriorityAtExit());
                ready=false; held.clear(); sent.clear();
                LinearLayout layout=new LinearLayout(MainActivity.this);layout.setOrientation(LinearLayout.VERTICAL);layout.setGravity(android.view.Gravity.CENTER);layout.setBackgroundColor(Color.rgb(14,23,40));layout.setPadding(40,40,40,40);
                TextView message=new TextView(MainActivity.this);message.setTextColor(Color.WHITE);message.setTextSize(20);message.setText("Riftbound's graphics process stopped. Your save data has not been cleared.\nSelect Retry or collect the crash log using the PC installer folder.");layout.addView(message);
                Button retry=new Button(MainActivity.this);retry.setText("Retry");retry.setOnClickListener(b->recreate());layout.addView(retry);setContentView(layout);web=null;v.destroy();retry.requestFocus();return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return !GAME.equals(r.getUrl().toString());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return !GAME.equals(url);}
            @Override public void onPageFinished(WebView v,String url){if(GAME.equals(url)){ready=true;sent.clear();controllerFamily="";js("native()");if(paused)js("suspend()");}}
        });
        setContentView(web);
        web.setFocusableInTouchMode(true);
        web.requestFocus();
        web.loadUrl(GAME);
    }
    private void immersive(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();else clearInput();}
    private void js(String call){if(ready&&web!=null)web.evaluateJavascript("if(window.RiftTV)window.RiftTV."+call+";",null);}
    private void send(String action,boolean down){if(Boolean.valueOf(down).equals(sent.get(action)))return;sent.put(action,down);js("button('"+action+"',"+down+")");}
    // Do not expose device IDs or raw names to the web layer. Only send a
    // fixed family token when the player actually uses that input device.
    static String controllerFamilyFor(int vendor, String deviceName, boolean gamepad, boolean keyboard) {
        String name=deviceName==null?"":deviceName.toLowerCase(Locale.US);
        if((gamepad&&vendor==0x054c)||name.contains("dualshock")||name.contains("dualsense")||name.contains("playstation")||name.contains("sony interactive"))return "playstation";
        if((gamepad&&vendor==0x045e)||name.contains("xbox")||name.contains("xinput")||name.contains("x-box")||name.contains("steam deck"))return "xbox";
        if((gamepad&&vendor==0x057e)||name.contains("nintendo")||name.contains("joy-con")||name.contains("switch pro"))return "nintendo";
        if(gamepad)return "generic";
        if(keyboard)return "keyboardNative";
        return "remote";
    }
    private void reportController(InputDevice d,int source,boolean explicitPad) {
        int sources=d==null?source:d.getSources()|source;
        boolean gamepad=explicitPad||(sources&InputDevice.SOURCE_GAMEPAD)==InputDevice.SOURCE_GAMEPAD||(sources&InputDevice.SOURCE_JOYSTICK)==InputDevice.SOURCE_JOYSTICK;
        boolean keyboard=!gamepad&&(source&InputDevice.SOURCE_KEYBOARD)==InputDevice.SOURCE_KEYBOARD&&(sources&InputDevice.SOURCE_DPAD)!=InputDevice.SOURCE_DPAD&&!((d==null?"":String.valueOf(d.getName())).toLowerCase(Locale.US).contains("remote"));
        String family=controllerFamilyFor(d==null?0:d.getVendorId(),d==null?null:d.getName(),gamepad,keyboard);
        if(!family.equals(controllerFamily)){controllerFamily=family;js("controller('"+family+"')");}
    }
    private String action(int key){switch(key){
        case KeyEvent.KEYCODE_DPAD_UP:return "up";
        case KeyEvent.KEYCODE_DPAD_DOWN:return "down";
        case KeyEvent.KEYCODE_DPAD_LEFT:return "left";
        case KeyEvent.KEYCODE_DPAD_RIGHT:return "right";
        case KeyEvent.KEYCODE_BUTTON_A:case KeyEvent.KEYCODE_DPAD_CENTER:case KeyEvent.KEYCODE_ENTER:case KeyEvent.KEYCODE_NUMPAD_ENTER:return "confirm";
        case KeyEvent.KEYCODE_BUTTON_B:case KeyEvent.KEYCODE_BACK:case KeyEvent.KEYCODE_ESCAPE:return "back";
        case KeyEvent.KEYCODE_BUTTON_X:return "run";
        case KeyEvent.KEYCODE_BUTTON_Y:return "menu";
        case KeyEvent.KEYCODE_BUTTON_L1:return "journal";
        case KeyEvent.KEYCODE_BUTTON_R1:return "map";
        case KeyEvent.KEYCODE_BUTTON_L2:return "sprint";
        case KeyEvent.KEYCODE_BUTTON_R2:return "quests";
        case KeyEvent.KEYCODE_BUTTON_START:case KeyEvent.KEYCODE_MENU:return "options";
        default:return null;
    }}
    private boolean isDirection(String a){for(String d:dirs)if(d.equals(a))return true;return false;}
    private void refreshDirection(String a){for(int i=0;i<dirs.length;i++)if(dirs[i].equals(a))send(a,held.contains(a)||hat[i]);}
    @Override public boolean dispatchKeyEvent(KeyEvent e){
        if(!ready)return super.dispatchKeyEvent(e);
        String a=action(e.getKeyCode());
        if(a==null)return super.dispatchKeyEvent(e);
        if(e.getAction()==KeyEvent.ACTION_DOWN){
            final int key=e.getKeyCode();
            reportController(e.getDevice(),e.getSource(),key>=KeyEvent.KEYCODE_BUTTON_A&&key<=KeyEvent.KEYCODE_BUTTON_MODE);
            if(held.add(a)){if(isDirection(a))refreshDirection(a);else send(a,true);}}
        else if(e.getAction()==KeyEvent.ACTION_UP){held.remove(a);if(isDirection(a))refreshDirection(a);else send(a,(a.equals("sprint")&&analogSprint)||(a.equals("quests")&&analogQuests));}
        return true;
    }
    private float axis(MotionEvent e,int axis){float v=e.getAxisValue(axis);InputDevice dev=e.getDevice();InputDevice.MotionRange range=dev==null?null:dev.getMotionRange(axis,e.getSource());float flat=range==null?.12f:Math.max(.12f,range.getFlat());return Math.abs(v)>flat?v:0;}
    // PS4/standard Android gamepads usually expose right X as AXIS_Z;
    // some report AXIS_RX instead. Only signed stick ranges qualify, so
    // one-sided trigger axes are never mistaken for camera movement.
    private boolean signedAxis(MotionEvent e,int a){
        InputDevice d=e.getDevice();
        if(d==null)return false;
        InputDevice.MotionRange r=d.getMotionRange(a,e.getSource());
        if(r==null)r=d.getMotionRange(a);
        return r!=null&&r.getMin()<-.4f&&r.getMax()>.4f;
    }
    private int rightAxis(MotionEvent e){
        if(signedAxis(e,MotionEvent.AXIS_RX)&&signedAxis(e,MotionEvent.AXIS_RY))
            return MotionEvent.AXIS_RX;
        if(signedAxis(e,MotionEvent.AXIS_Z))return MotionEvent.AXIS_Z;
        if(signedAxis(e,MotionEvent.AXIS_RX))return MotionEvent.AXIS_RX;
        return -1;
    }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e){
        if(ready&&(e.getSource()&InputDevice.SOURCE_JOYSTICK)==InputDevice.SOURCE_JOYSTICK&&e.getAction()==MotionEvent.ACTION_MOVE){
            int rightStickAxis=rightAxis(e);boolean rightCapable=rightStickAxis>=0;
            float rawX=axis(e,MotionEvent.AXIS_X),rawY=axis(e,MotionEvent.AXIS_Y),right=rightCapable?axis(e,rightStickAxis):0;
            if(Math.abs(rawX)>.25f||Math.abs(rawY)>.25f||Math.abs(right)>.25f||Math.abs(e.getAxisValue(MotionEvent.AXIS_HAT_X))>.5f||Math.abs(e.getAxisValue(MotionEvent.AXIS_HAT_Y))>.5f||e.getAxisValue(MotionEvent.AXIS_LTRIGGER)>.5f||e.getAxisValue(MotionEvent.AXIS_RTRIGGER)>.5f)
                reportController(e.getDevice(),e.getSource(),true);
            float x=rawX,y=rawY;
            x=Math.abs(x)>.35f?(x>0?1f:-1f):0f; y=Math.abs(y)>.35f?(y>0?1f:-1f):0f;
            if(Math.abs(x-previousX)>.04f||Math.abs(y-previousY)>.04f||((x==0||y==0)&&(x!=previousX||y!=previousY))
                ||rightCapable!=previousRightCapable||Math.abs(right-previousRightX)>.05f||(right==0&&previousRightX!=0)
                ||Math.abs(rawX-previousRawX)>.08f||Math.abs(rawY-previousRawY)>.08f
                ||(rawX==0&&previousRawX!=0)||(rawY==0&&previousRawY!=0)){
                previousX=x;previousY=y;previousRightX=right;previousRawX=rawX;previousRawY=rawY;previousRightCapable=rightCapable;
                // Preserve the old quantised left axes for every overhead
                // and menu caller; raw left and right stick are optional
                // extra fields consumed exclusively by first-person JS.
                if(rightCapable)js(String.format(Locale.US,"axis(%.3f,%.3f,%.3f,%.3f,%.3f)",x,y,right,rawX,rawY));
                else js(String.format(Locale.US,"axis(%.3f,%.3f)",x,y));
            }
            float hx=axis(e,MotionEvent.AXIS_HAT_X),hy=axis(e,MotionEvent.AXIS_HAT_Y);boolean[] next={hx<-.5f,hx>.5f,hy<-.5f,hy>.5f};
            for(int i=0;i<4;i++)if(hat[i]!=next[i]){hat[i]=next[i];refreshDirection(dirs[i]);}
            // Some controllers report L2/R2 as analogue axes rather than key events.
            float lt=Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER),e.getAxisValue(MotionEvent.AXIS_BRAKE));
            float rt=Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER),e.getAxisValue(MotionEvent.AXIS_GAS));
            analogSprint=lt>.5f;analogQuests=rt>.5f;send("sprint",held.contains("sprint")||analogSprint);send("quests",held.contains("quests")||analogQuests);
            return true;
        }
        return super.dispatchGenericMotionEvent(e);
    }
    private void clearInput(){controllerFamily="";analogSprint=analogQuests=false;for(String a:held)send(a,false);held.clear();for(int i=0;i<4;i++){hat[i]=false;send(dirs[i],false);}previousX=previousY=previousRightX=previousRawX=previousRawY=0;previousRightCapable=false;js("axis(0,0)");send("sprint",false);send("quests",false);}
    @Override public void onBackPressed(){if(ready){send("back",true);send("back",false);}else super.onBackPressed();}
    @Override protected void onPause(){paused=true;clearInput();js("suspend()");if(web!=null)web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();paused=false;if(web!=null){web.onResume();js("resume()");}immersive();}
    @Override protected void onDestroy(){ready=false;if(web!=null){web.stopLoading();web.destroy();web=null;}super.onDestroy();}
}
