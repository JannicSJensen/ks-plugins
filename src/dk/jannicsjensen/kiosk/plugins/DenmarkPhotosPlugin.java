// SPDX-License-Identifier: Apache-2.0
package dk.jannicsjensen.kiosk.plugins;

import java.util.LinkedHashMap;
import java.util.Map;
import me.jxl.kiosk.plugins.KioskPlugin;
import me.jxl.kiosk.plugins.PluginHost;

public final class DenmarkPhotosPlugin implements KioskPlugin {
    private PluginHost host;
    private Map<String, Object> published;

    private static Map<String, Object> options(Map<String, Object> settings) {
        Object interval = settings.containsKey("interval") ? settings.get("interval") : 30;
        if (!(interval instanceof Number)) {
            throw new IllegalArgumentException("Time per photo must be a number.");
        }
        double seconds = ((Number) interval).doubleValue();
        if (!Double.isFinite(seconds) || seconds < 5 || seconds > 600) {
            throw new IllegalArgumentException("Time per photo must be between 5 and 600 seconds.");
        }
        Object fit = settings.containsKey("fit") ? settings.get("fit") : "Fill";
        if (!"Fill".equals(fit) && !"Fit".equals(fit)) {
            throw new IllegalArgumentException("Photo sizing must be Fill or Fit.");
        }
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("interval", seconds);
        data.put("fit", "Fit".equals(fit) ? "contain" : "cover");
        return data;
    }

    @Override public void start(PluginHost host, Map<String, Object> settings) {
        this.host = host;
        configure(settings);
        host.status("Ready. Choose Denmark in Screensaver > Screensaver mode.", false);
    }

    @Override public void configure(Map<String, Object> settings) {
        Map<String, Object> data = options(settings);
        if (!data.equals(published)) {
            host.publishScreensaverAsset("denmark", "Denmark", "denmark/index.html", data);
            published = data;
        }
    }

    @Override public void execute(String command, Map<String, Object> arguments) {
        throw new IllegalArgumentException("Unknown command: " + command);
    }

    @Override public void onEvent(String event, Map<String, Object> payload) {}

    @Override public void stop() {
        if (host != null) {
            host.removeScreensaver("denmark");
            host = null;
            published = null;
        }
    }
}
