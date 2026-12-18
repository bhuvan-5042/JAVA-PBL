import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.*;
import java.util.List;

/**
 * MainFrame is the main application window with three tabs:
 * 1. Donors - Add, view, search, and delete donors
 * 2. Blood Stock - View stock, add/remove units
 * 3. Requests - Make blood requests, check stock
 */
public class MainFrame extends JFrame {
    private BloodBank bloodBank; // Reference to data manager
    
    // ========== DONORS TAB COMPONENTS ==========
    private JTextField nameField, ageField, phoneField, cityField;
    private JComboBox<String> bloodGroupCombo;
    private JTable donorsTable;
    private DefaultTableModel donorsTableModel;
    private JTextField searchField;
    
    // ========== STOCK TAB COMPONENTS ==========
    private JTable stockTable;
    private DefaultTableModel stockTableModel;
    private JComboBox<String> stockBloodGroupCombo;
    private JTextField stockUnitsField;
    
    // ========== REQUESTS TAB COMPONENTS ==========
    private JTextField patientNameField;
    private JComboBox<String> requestBloodGroupCombo;
    private JTextField requestUnitsField;

    /**
     * Constructor sets up the main window and all tabs.
     * @param bloodBank the data manager instance
     */
    public MainFrame(BloodBank bloodBank) {
        this.bloodBank = bloodBank;
        setupWindow();
        createTabs();
        loadDonorsTable(); // Initial load of donor data
        loadStockTable();  // Initial load of stock data
    }

    /**
     * Configures the main window properties.
     */
    private void setupWindow() {
        setTitle("Blood Bank Management System");
        setSize(800, 600);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null); // Center on screen
    }

    /**
     * Creates the JTabbedPane with three tabs.
     */
    private void createTabs() {
        JTabbedPane tabbedPane = new JTabbedPane();
        
        tabbedPane.addTab("Donors", createDonorsTab());
        tabbedPane.addTab("Blood Stock", createStockTab());
        tabbedPane.addTab("Requests", createRequestsTab());
        
        add(tabbedPane);
    }

    // ========== DONORS TAB ==========
    
    /**
     * Creates the Donors tab with form, table, and search.
     * @return JPanel containing the donors UI
     */
    private JPanel createDonorsTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // --- Top: Add Donor Form ---
        JPanel formPanel = new JPanel(new GridLayout(6, 2, 5, 5));
        formPanel.setBorder(BorderFactory.createTitledBorder("Add New Donor"));

        formPanel.add(new JLabel("Name:"));
        nameField = new JTextField();
        formPanel.add(nameField);

        formPanel.add(new JLabel("Age:"));
        ageField = new JTextField();
        formPanel.add(ageField);

        formPanel.add(new JLabel("Blood Group:"));
        bloodGroupCombo = new JComboBox<>(bloodBank.getBloodGroups());
        formPanel.add(bloodGroupCombo);

        formPanel.add(new JLabel("Phone Number:"));
        phoneField = new JTextField();
        formPanel.add(phoneField);

        formPanel.add(new JLabel("City:"));
        cityField = new JTextField();
        formPanel.add(cityField);

        JButton addButton = new JButton("Add Donor");
        addButton.addActionListener(e -> addDonor());
        formPanel.add(new JLabel()); // Empty label for alignment
        formPanel.add(addButton);

        // --- Center: Donors Table with Search ---
        JPanel tablePanel = new JPanel(new BorderLayout(5, 5));
        
        // Search bar
        JPanel searchPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        searchPanel.add(new JLabel("Search by Blood Group:"));
        searchField = new JTextField(10);
        searchField.addActionListener(e -> filterDonors());
        JButton searchButton = new JButton("Search");
        searchButton.addActionListener(e -> filterDonors());
        JButton clearButton = new JButton("Show All");
        clearButton.addActionListener(e -> loadDonorsTable());
        searchPanel.add(searchField);
        searchPanel.add(searchButton);
        searchPanel.add(clearButton);
        
        // Table
        String[] donorColumns = {"Name", "Age", "Blood Group", "Phone", "City"};
        donorsTableModel = new DefaultTableModel(donorColumns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false; // Make table read-only
            }
        };
        donorsTable = new JTable(donorsTableModel);
        donorsTable.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        JScrollPane scrollPane = new JScrollPane(donorsTable);

        // Delete button
        JButton deleteButton = new JButton("Delete Selected Donor");
        deleteButton.addActionListener(e -> deleteDonor());

        tablePanel.add(searchPanel, BorderLayout.NORTH);
        tablePanel.add(scrollPane, BorderLayout.CENTER);
        tablePanel.add(deleteButton, BorderLayout.SOUTH);

        panel.add(formPanel, BorderLayout.NORTH);
        panel.add(tablePanel, BorderLayout.CENTER);

        return panel;
    }

    /**
     * Validates input and adds a new donor.
     */
    private void addDonor() {
        String name = nameField.getText().trim();
        String ageText = ageField.getText().trim();
        String bloodGroup = (String) bloodGroupCombo.getSelectedItem();
        String phone = phoneField.getText().trim();
        String city = cityField.getText().trim();

        // Validation
        if (name.isEmpty() || ageText.isEmpty() || phone.isEmpty() || city.isEmpty()) {
            showError("All fields are required!");
            return;
        }

        int age;
        try {
            age = Integer.parseInt(ageText);
        } catch (NumberFormatException e) {
            showError("Age must be a number!");
            return;
        }

        if (age < 18 || age > 65) {
            showError("Age must be between 18 and 65!");
            return;
        }

        if (!phone.matches("\\d+")) {
            showError("Phone number must contain only digits!");
            return;
        }

        // Create and add donor
        Donor donor = new Donor(name, age, bloodGroup, phone, city);
        bloodBank.addDonor(donor);
        
        // Also add 1 unit to stock for this blood group (donation)
        bloodBank.addStock(bloodGroup, 1);
        
        clearDonorForm();
        loadDonorsTable();
        loadStockTable(); // Refresh stock tab too
        showMessage("Donor added successfully! 1 unit added to " + bloodGroup + " stock.");
    }

    /**
     * Clears the donor form fields.
     */
    private void clearDonorForm() {
        nameField.setText("");
        ageField.setText("");
        phoneField.setText("");
        cityField.setText("");
        bloodGroupCombo.setSelectedIndex(0);
    }

    /**
     * Loads all donors into the table.
     */
    private void loadDonorsTable() {
        donorsTableModel.setRowCount(0); // Clear table
        List<Donor> donors = bloodBank.getAllDonors();
        for (Donor d : donors) {
            donorsTableModel.addRow(new Object[]{
                d.getName(), d.getAge(), d.getBloodGroup(), d.getPhoneNumber(), d.getCity()
            });
        }
    }

    /**
     * Filters donors by blood group entered in search field.
     */
    private void filterDonors() {
        String searchText = searchField.getText().trim().toUpperCase();
        if (searchText.isEmpty()) {
            loadDonorsTable();
            return;
        }

        donorsTableModel.setRowCount(0);
        List<Donor> donors = bloodBank.getDonorsByBloodGroup(searchText);
        for (Donor d : donors) {
            donorsTableModel.addRow(new Object[]{
                d.getName(), d.getAge(), d.getBloodGroup(), d.getPhoneNumber(), d.getCity()
            });
        }
    }

    /**
     * Deletes the selected donor from the table.
     */
    private void deleteDonor() {
        int selectedRow = donorsTable.getSelectedRow();
        if (selectedRow == -1) {
            showError("Please select a donor to delete!");
            return;
        }

        int confirm = JOptionPane.showConfirmDialog(this, 
            "Are you sure you want to delete this donor?", 
            "Confirm Delete", JOptionPane.YES_NO_OPTION);
        
        if (confirm == JOptionPane.YES_OPTION) {
            // Convert view row to model row (in case of sorting)
            int modelRow = donorsTable.convertRowIndexToModel(selectedRow);
            bloodBank.removeDonor(modelRow);
            loadDonorsTable();
            showMessage("Donor deleted successfully!");
        }
    }

    // ========== BLOOD STOCK TAB ==========
    
    /**
     * Creates the Blood Stock tab with stock table and add/remove controls.
     * @return JPanel containing the stock UI
     */
    private JPanel createStockTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // --- Top: Stock Table ---
        String[] stockColumns = {"Blood Group", "Units Available"};
        stockTableModel = new DefaultTableModel(stockColumns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        stockTable = new JTable(stockTableModel);
        JScrollPane scrollPane = new JScrollPane(stockTable);
        scrollPane.setBorder(BorderFactory.createTitledBorder("Current Blood Stock"));

        // --- Bottom: Add/Remove Units Form ---
        JPanel controlPanel = new JPanel(new GridLayout(2, 4, 5, 5));
        controlPanel.setBorder(BorderFactory.createTitledBorder("Update Stock"));

        controlPanel.add(new JLabel("Blood Group:"));
        stockBloodGroupCombo = new JComboBox<>(bloodBank.getBloodGroups());
        controlPanel.add(stockBloodGroupCombo);

        controlPanel.add(new JLabel("Units:"));
        stockUnitsField = new JTextField();
        controlPanel.add(stockUnitsField);

        JButton addStockButton = new JButton("Add Units (Donation)");
        addStockButton.addActionListener(e -> updateStock(true));
        controlPanel.add(addStockButton);

        JButton removeStockButton = new JButton("Remove Units (Usage)");
        removeStockButton.addActionListener(e -> updateStock(false));
        controlPanel.add(removeStockButton);

        panel.add(scrollPane, BorderLayout.CENTER);
        panel.add(controlPanel, BorderLayout.SOUTH);

        return panel;
    }

    /**
     * Loads current stock into the table.
     */
    private void loadStockTable() {
        stockTableModel.setRowCount(0);
        Object[][] data = bloodBank.getStockTableData();
        for (Object[] row : data) {
            stockTableModel.addRow(row);
        }
    }

    /**
     * Adds or removes units from stock.
     * @param isAdd true to add units, false to remove
     */
    private void updateStock(boolean isAdd) {
        String bloodGroup = (String) stockBloodGroupCombo.getSelectedItem();
        String unitsText = stockUnitsField.getText().trim();

        if (unitsText.isEmpty()) {
            showError("Please enter number of units!");
            return;
        }

        int units;
        try {
            units = Integer.parseInt(unitsText);
        } catch (NumberFormatException e) {
            showError("Units must be a number!");
            return;
        }

        if (units <= 0) {
            showError("Units must be greater than 0!");
            return;
        }

        boolean success;
        if (isAdd) {
            bloodBank.addStock(bloodGroup, units);
            success = true;
        } else {
            success = bloodBank.removeStock(bloodGroup, units);
        }

        if (success) {
            stockUnitsField.setText("");
            loadStockTable();
            showMessage(isAdd ? "Units added to stock!" : "Units removed from stock!");
        } else {
            showError("Not enough stock available for " + bloodGroup + "!");
        }
    }

    // ========== REQUESTS TAB ==========
    
    /**
     * Creates the Requests tab for blood requests.
     * @return JPanel containing the requests UI
     */
    private JPanel createRequestsTab() {
        JPanel panel = new JPanel(new BorderLayout(10, 10));
        panel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // --- Request Form ---
        JPanel formPanel = new JPanel(new GridLayout(4, 2, 5, 5));
        formPanel.setBorder(BorderFactory.createTitledBorder("New Blood Request"));

        formPanel.add(new JLabel("Patient Name:"));
        patientNameField = new JTextField();
        formPanel.add(patientNameField);

        formPanel.add(new JLabel("Blood Group Needed:"));
        requestBloodGroupCombo = new JComboBox<>(bloodBank.getBloodGroups());
        formPanel.add(requestBloodGroupCombo);

        formPanel.add(new JLabel("Units Needed:"));
        requestUnitsField = new JTextField();
        formPanel.add(requestUnitsField);

        JButton requestButton = new JButton("Submit Request");
        requestButton.addActionListener(e -> processRequest());
        formPanel.add(new JLabel());
        formPanel.add(requestButton);

        panel.add(formPanel, BorderLayout.NORTH);

        return panel;
    }

    /**
     * Processes a blood request - checks stock and approves/rejects.
     */
    private void processRequest() {
        String patientName = patientNameField.getText().trim();
        String bloodGroup = (String) requestBloodGroupCombo.getSelectedItem();
        String unitsText = requestUnitsField.getText().trim();

        if (patientName.isEmpty() || unitsText.isEmpty()) {
            showError("All fields are required!");
            return;
        }

        int units;
        try {
            units = Integer.parseInt(unitsText);
        } catch (NumberFormatException e) {
            showError("Units must be a number!");
            return;
        }

        if (units <= 0) {
            showError("Units must be greater than 0!");
            return;
        }

        int available = bloodBank.getStock(bloodGroup);
        
        if (available >= units) {
            bloodBank.removeStock(bloodGroup, units);
            showMessage("REQUEST APPROVED\n\n" +
                "Patient: " + patientName + "\n" +
                "Blood Group: " + bloodGroup + "\n" +
                "Units Requested: " + units + "\n" +
                "Units Remaining: " + (available - units));
            
            patientNameField.setText("");
            requestUnitsField.setText("");
            loadStockTable(); // Refresh stock tab
        } else {
            showError("REQUEST DENIED\n\n" +
                "Not enough stock for " + bloodGroup + "!\n" +
                "Available: " + available + " units\n" +
                "Requested: " + units + " units");
        }
    }

    // ========== HELPER METHODS ==========
    
    /**
     * Shows an error message dialog.
     */
    private void showError(String message) {
        JOptionPane.showMessageDialog(this, message, "Error", JOptionPane.ERROR_MESSAGE);
    }

    /**
     * Shows an information message dialog.
     */
    private void showMessage(String message) {
        JOptionPane.showMessageDialog(this, message, "Information", JOptionPane.INFORMATION_MESSAGE);
    }
}