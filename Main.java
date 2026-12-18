import javax.swing.*;

/**
 * Main class - Entry point of the Blood Bank Management System.
 * Creates the BloodBank data manager and launches the main window.
 */
public class Main {
    /**
     * Main method - program starts here.
     * Runs the GUI on the Event Dispatch Thread (EDT) for thread safety.
     * @param args command line arguments (not used)
     */
    public static void main(String[] args) {
        // SwingUtilities.invokeLater ensures GUI runs on the Event Dispatch Thread
        // This is the correct way to start a Swing application
        SwingUtilities.invokeLater(() -> {
            // Create the data manager (loads saved data from files)
            BloodBank bloodBank = new BloodBank();
            
            // Create and show the main window
            MainFrame frame = new MainFrame(bloodBank);
            frame.setVisible(true);
        });
    }
}