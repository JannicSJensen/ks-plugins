// SPDX-License-Identifier: Apache-2.0
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import dk.jannicsjensen.kiosk.plugins.DenmarkPhotosPlugin;
import me.jxl.kiosk.plugins.PluginHost;

public final class DenmarkPhotosTest {
    static final class Host implements PluginHost {
        Map<String, Object> data;
        int publications;
        int removals;
        boolean active = true;
        void requireActive() {
            if (!active) throw new IllegalStateException("Host has been revoked");
        }
        public void publishScreensaverAsset(String key, String title, String entry, Map<String, Object> data) {
            requireActive();
            assert "denmark".equals(key);
            assert "Denmark Christmas".equals(title);
            assert "denmark/index.html".equals(entry);
            this.data = new HashMap<>(data);
            publications++;
        }
        public void removeScreensaver(String key) {
            requireActive();
            assert "denmark".equals(key);
            removals++;
        }
        public void showWindow(String title, String message, String label) { throw new AssertionError(); }
        public void hideWindow() { throw new AssertionError(); }
        public void log(String message) {}
        public void status(String message, boolean error) { requireActive(); assert !error; }
    }

    public static void main(String[] args) {
        Host host = new Host();
        DenmarkPhotosPlugin plugin = new DenmarkPhotosPlugin();
        plugin.start(host, Collections.emptyMap());
        assert Double.valueOf(30).equals(host.data.get("interval"));
        assert "cover".equals(host.data.get("fit"));
        assert "Steady".equals(host.data.get("snow"));
        assert Boolean.TRUE.equals(host.data.get("santa"));
        assert Boolean.TRUE.equals(host.data.get("candle"));
        assert Boolean.TRUE.equals(host.data.get("showDayDate"));
        assert Boolean.FALSE.equals(host.data.get("showLocation"));
        assert Double.valueOf(120).equals(host.data.get("santaInterval"));
        plugin.configure(Collections.emptyMap());
        assert host.publications == 1 : "Unchanged settings restarted the slideshow";

        Map<String, Object> settings = new HashMap<>();
        settings.put("interval", 60);
        settings.put("fit", "Fit");
        plugin.configure(settings);
        assert host.publications == 2;
        assert Double.valueOf(60).equals(host.data.get("interval"));
        assert "contain".equals(host.data.get("fit"));
        settings.put("snow", "Blizzard");
        settings.put("santa", false);
        settings.put("candle", false);
        settings.put("showDayDate", false);
        settings.put("showLocation", true);
        settings.put("santaInterval", 300);
        plugin.configure(settings);
        assert host.publications == 3;
        assert "Blizzard".equals(host.data.get("snow"));
        assert Boolean.FALSE.equals(host.data.get("santa"));
        assert Boolean.FALSE.equals(host.data.get("candle"));
        assert Boolean.FALSE.equals(host.data.get("showDayDate"));
        assert Boolean.TRUE.equals(host.data.get("showLocation"));
        assert Double.valueOf(300).equals(host.data.get("santaInterval"));
        for (String key : new String[] { "snow", "santa", "santaInterval", "candle", "showDayDate", "showLocation" }) {
            Object saved = settings.get(key);
            settings.put(key, "invalid");
            try {
                plugin.configure(settings);
                throw new AssertionError("Invalid animation setting accepted: " + key);
            } catch (IllegalArgumentException expected) {}
            settings.put(key, saved);
        }
        for (double invalid : new double[] { 0, 1801, Double.NaN, Double.POSITIVE_INFINITY }) {
            settings.put("santaInterval", invalid);
            try {
                plugin.configure(settings);
                throw new AssertionError("Invalid flyby interval accepted");
            } catch (IllegalArgumentException expected) {}
        }
        settings.put("santaInterval", 300);

        for (Object invalid : new Object[] { 0, 601, Double.NaN, Double.POSITIVE_INFINITY, "30", null }) {
            settings.put("interval", invalid);
            try {
                plugin.configure(settings);
                throw new AssertionError("Invalid interval accepted: " + invalid);
            } catch (IllegalArgumentException expected) {}
        }
        settings.put("interval", 30);
        settings.put("fit", "Stretch");
        try {
            plugin.configure(settings);
            throw new AssertionError("Invalid sizing accepted");
        } catch (IllegalArgumentException expected) {}
        assert host.publications == 3 : "Invalid settings changed the renderer";

        host.active = false;
        plugin.stop();
        assert host.removals == 0;
        plugin.stop();
        assert host.removals == 0;
        Host restartedHost = new Host();
        plugin.start(restartedHost, Collections.emptyMap());
        assert restartedHost.publications == 1 : "Restart did not restore the renderer";
        restartedHost.active = false;
        plugin.stop();
    }
}
