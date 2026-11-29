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
        Object showDayDate = settings.containsKey("showDayDate") ? settings.get("showDayDate") : true;
        if (!(showDayDate instanceof Boolean)) {
            throw new IllegalArgumentException("Show day and date must be a boolean.");
        }
        Object showLocation = settings.containsKey("showLocation") ? settings.get("showLocation") : false;
        if (!(showLocation instanceof Boolean)) {
            throw new IllegalArgumentException("Show scene location must be a boolean.");
        }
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
        Object snow = settings.containsKey("snow") ? settings.get("snow") : "Steady";
        if (!"Off".equals(snow) && !"Light".equals(snow) &&
            !"Steady".equals(snow) && !"Blizzard".equals(snow)) {
            throw new IllegalArgumentException("Snowfall must be Off, Light, Steady or Blizzard.");
        }
        Object santa = settings.containsKey("santa") ? settings.get("santa") : true;
        if (!(santa instanceof Boolean)) {
            throw new IllegalArgumentException("Santa flies past must be a boolean.");
        }
        Object candle = settings.containsKey("candle") ? settings.get("candle") : true;
        if (!(candle instanceof Boolean)) {
            throw new IllegalArgumentException("Danish calendar candle must be a boolean.");
        }
        Object santaInterval = settings.containsKey("santaInterval") ? settings.get("santaInterval") : 120;
        if (!(santaInterval instanceof Number)) {
            throw new IllegalArgumentException("Santa flyby interval must be a number.");
        }
        double santaSeconds = ((Number) santaInterval).doubleValue();
        if (!Double.isFinite(santaSeconds) || santaSeconds < 30 || santaSeconds > 1800) {
            throw new IllegalArgumentException("Santa flyby interval must be between 30 and 1800 seconds.");
        }
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("showDayDate", showDayDate);
        data.put("showLocation", showLocation);
        data.put("interval", seconds);
        data.put("fit", "Fit".equals(fit) ? "contain" : "cover");
        data.put("snow", snow);
        data.put("santa", santa);
        data.put("candle", candle);
        data.put("santaInterval", santaSeconds);
        return data;
    }

    @Override public void start(PluginHost host, Map<String, Object> settings) {
        this.host = host;
        configure(settings);
        host.status("Ready. Choose Denmark Christmas in Screensaver > Screensaver mode.", false);
    }

    @Override public void configure(Map<String, Object> settings) {
        Map<String, Object> data = options(settings);
        if (!data.equals(published)) {
            host.publishScreensaverAsset("denmark", "Denmark Christmas", "denmark/index.html", data);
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
