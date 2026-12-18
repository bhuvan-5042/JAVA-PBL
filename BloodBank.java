import java.io.*;
import java.util.ArrayList;
import java.util.List;

/**
 * BloodBank class manages all data for the blood bank system.
 * It stores donors in a list and tracks blood stock per blood group.
 * Handles saving/loading data to/from CSV files.
 */
public class BloodBank {
    // List to store all donors in memory
    private List<Donor> donors;
    
    // Array to store blood stock for each blood group
    // Index mapping: 0=A+, 1=A-, 2=B+, 3=B-, 4=AB+, 5=AB-, 6=O+, 7=O-
    private int[] bloodStock;
    
    // File names for data persistence
    private static final String DONORS_FILE = "donors.csv";
    private static final String STOCK_FILE = "stock.csv";
    
    // Blood group names in fixed order (matches array indices)
    private static final String[] BLOOD_GROUPS = {"A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"};

    /**
     * Constructor initializes empty lists and loads data from files.
     */
    public BloodBank() {
        donors = new ArrayList<>();
        bloodStock = new int[8]; // 8 blood groups, all start at 0
        loadData(); // Load saved data on startup
    }

    // ========== DONOR MANAGEMENT ==========
    
    /**
     * Adds a new donor to the list and saves to file.
     * @param donor the donor to add
     */
    public void addDonor(Donor donor) {
        donors.add(donor);
        saveDonors(); // Save immediately after adding
    }

    /**
     * Removes a donor at the given index and saves to file.
     * @param index position of donor in the list
     * @return true if removed successfully, false if invalid index
     */
    public boolean removeDonor(int index) {
        if (index >= 0 && index < donors.size()) {
            donors.remove(index);
            saveDonors();
            return true;
        }
        return false;
    }

    /**
     * Returns all donors (used for displaying in table).
     * @return list of all donors
     */
    public List<Donor> getAllDonors() {
        return donors;
    }

    /**
     * Returns donors filtered by blood group.
     * @param bloodGroup blood group to filter by (e.g., "A+")
     * @return list of matching donors
     */
    public List<Donor> getDonorsByBloodGroup(String bloodGroup) {
        List<Donor> filtered = new ArrayList<>();
        for (Donor d : donors) {
            if (d.getBloodGroup().equals(bloodGroup)) {
                filtered.add(d);
            }
        }
        return filtered;
    }

    // ========== BLOOD STOCK MANAGEMENT ==========
    
    /**
     * Gets the array index for a blood group.
     * @param bloodGroup blood group string (e.g., "A+")
     * @return index 0-7, or -1 if not found
     */
    private int getBloodGroupIndex(String bloodGroup) {
        for (int i = 0; i < BLOOD_GROUPS.length; i++) {
            if (BLOOD_GROUPS[i].equals(bloodGroup)) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Gets current stock for a blood group.
     * @param bloodGroup blood group string
     * @return units available
     */
    public int getStock(String bloodGroup) {
        int index = getBloodGroupIndex(bloodGroup);
        if (index != -1) {
            return bloodStock[index];
        }
        return 0;
    }

    /**
     * Adds units to blood stock (when donation received).
     * @param bloodGroup blood group string
     * @param units number of units to add
     */
    public void addStock(String bloodGroup, int units) {
        int index = getBloodGroupIndex(bloodGroup);
        if (index != -1 && units > 0) {
            bloodStock[index] += units;
            saveStock();
        }
    }

    /**
     * Removes units from blood stock (when request fulfilled).
     * Checks if enough stock exists before removing.
     * @param bloodGroup blood group string
     * @param units number of units to remove
     * @return true if stock reduced, false if not enough stock
     */
    public boolean removeStock(String bloodGroup, int units) {
        int index = getBloodGroupIndex(bloodGroup);
        if (index != -1 && units > 0 && bloodStock[index] >= units) {
            bloodStock[index] -= units;
            saveStock();
            return true;
        }
        return false; // Not enough stock or invalid input
    }

    /**
     * Returns all blood groups as an array.
     * @return array of blood group strings
     */
    public String[] getBloodGroups() {
        return BLOOD_GROUPS.clone(); // Return copy to prevent modification
    }

    /**
     * Returns current stock for all blood groups as a 2D array for JTable.
     * Each row: [Blood Group, Units Available]
     * @return 2D Object array for table model
     */
    public Object[][] getStockTableData() {
        Object[][] data = new Object[BLOOD_GROUPS.length][2];
        for (int i = 0; i < BLOOD_GROUPS.length; i++) {
            data[i][0] = BLOOD_GROUPS[i];
            data[i][1] = bloodStock[i];
        }
        return data;
    }

    // ========== FILE SAVE/LOAD ==========
    
    /**
     * Saves donors list to CSV file.
     * Each line: name,age,bloodGroup,phoneNumber,city
     */
    private void saveDonors() {
        try (PrintWriter writer = new PrintWriter(new FileWriter(DONORS_FILE))) {
            for (Donor d : donors) {
                writer.println(d.toCSV());
            }
        } catch (IOException e) {
            System.err.println("Error saving donors: " + e.getMessage());
        }
    }

    /**
     * Saves blood stock to CSV file.
     * Each line: bloodGroup,units
     */
    private void saveStock() {
        try (PrintWriter writer = new PrintWriter(new FileWriter(STOCK_FILE))) {
            for (int i = 0; i < BLOOD_GROUPS.length; i++) {
                writer.println(BLOOD_GROUPS[i] + "," + bloodStock[i]);
            }
        } catch (IOException e) {
            System.err.println("Error saving stock: " + e.getMessage());
        }
    }

    /**
     * Loads donors and stock from CSV files on startup.
     * Creates empty files if they don't exist.
     */
    private void loadData() {
        // Load donors
        File donorFile = new File(DONORS_FILE);
        if (donorFile.exists()) {
            try (BufferedReader reader = new BufferedReader(new FileReader(DONORS_FILE))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    Donor d = Donor.fromCSV(line);
                    if (d != null) {
                        donors.add(d);
                    }
                }
            } catch (IOException e) {
                System.err.println("Error loading donors: " + e.getMessage());
            }
        }

        // Load stock
        File stockFile = new File(STOCK_FILE);
        if (stockFile.exists()) {
            try (BufferedReader reader = new BufferedReader(new FileReader(STOCK_FILE))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    String[] parts = line.split(",");
                    if (parts.length == 2) {
                        String bg = parts[0];
                        int units = Integer.parseInt(parts[1]);
                        int index = getBloodGroupIndex(bg);
                        if (index != -1) {
                            bloodStock[index] = units;
                        }
                    }
                }
            } catch (IOException e) {
                System.err.println("Error loading stock: " + e.getMessage());
            }
        }
    }
}