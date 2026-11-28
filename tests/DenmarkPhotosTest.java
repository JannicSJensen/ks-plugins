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
        public void publishScreensaverAsset(String key, String title, String entry, Map<String, Object> data) {
            assert "denmark".equals(key);
            assert "Denmark".equals(title);
            assert "denmark/index.html".equals(entry);
            this.data = new HashMap<>(data);
            publications++;
        }
        public void removeScreensaver(String key) {
            assert "denmark".equals(key);
            removals++;
        }
        public void showWindow(String title, String message, String label) { throw new AssertionError(); }
        public void hideWindow() { throw new AssertionError(); }
        public void log(String message) {}
        public void status(String message, boolean error) { assert !error; }
    }

    public static void main(String[] args) {
        Host host = new Host();
        DenmarkPhotosPlugin plugin = new DenmarkPhotosPlugin();
        plugin.start(host, Collections.emptyMap());
        assert Double.valueOf(30).equals(host.data.get("interval"));
        assert "cover".equals(host.data.get("fit"));
        plugin.configure(Collections.emptyMap());
        assert host.publications == 1 : "Unchanged settings restarted the slideshow";

        Map<String, Object> settings = new HashMap<>();
        settings.put("interval", 60);
        settings.put("fit", "Fit");
        plugin.configure(settings);
        assert host.publications == 2;
        assert Double.valueOf(60).equals(host.data.get("interval"));
        assert "contain".equals(host.data.get("fit"));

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
        assert host.publications == 2 : "Invalid settings changed the renderer";

        plugin.stop();
        assert host.removals == 1;
        plugin.stop();
        assert host.removals == 1;
        plugin.start(host, Collections.emptyMap());
        assert host.publications == 3 : "Restart did not restore the renderer";
        plugin.stop();
    }
}
