import java.io.Serializable;

/**
 * Donor class represents a blood donor with their details.
 * This is a simple data class (POJO) to hold donor information.
 */
public class Donor implements Serializable {
    private static final long serialVersionUID = 1L;
    
    private String name;
    private int age;
    private String bloodGroup;
    private String phoneNumber;
    private String city;

    /**
     * Constructor to create a new Donor object.
     * @param name donor's full name
     * @param age donor's age
     * @param bloodGroup donor's blood group (e.g., A+, B-, etc.)
     * @param phoneNumber donor's phone number
     * @param city donor's city
     */
    public Donor(String name, int age, String bloodGroup, String phoneNumber, String city) {
        this.name = name;
        this.age = age;
        this.bloodGroup = bloodGroup;
        this.phoneNumber = phoneNumber;
        this.city = city;
    }

    // Getter methods - used to read the private fields
    public String getName() { return name; }
    public int getAge() { return age; }
    public String getBloodGroup() { return bloodGroup; }
    public String getPhoneNumber() { return phoneNumber; }
    public String getCity() { return city; }

    // Setter methods - used to modify the private fields
    public void setName(String name) { this.name = name; }
    public void setAge(int age) { this.age = age; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public void setCity(String city) { this.city = city; }

    /**
     * Converts donor data to a CSV line for saving to file.
     * Format: name,age,bloodGroup,phoneNumber,city
     * @return CSV formatted string
     */
    public String toCSV() {
        return name + "," + age + "," + bloodGroup + "," + phoneNumber + "," + city;
    }

    /**
     * Creates a Donor object from a CSV line.
     * @param csvLine a line from the CSV file
     * @return Donor object or null if parsing fails
     */
    public static Donor fromCSV(String csvLine) {
        try {
            String[] parts = csvLine.split(",");
            if (parts.length != 5) return null;
            
            String name = parts[0];
            int age = Integer.parseInt(parts[1]);
            String bloodGroup = parts[2];
            String phoneNumber = parts[3];
            String city = parts[4];
            
            return new Donor(name, age, bloodGroup, phoneNumber, city);
        } catch (Exception e) {
            return null; // Return null if parsing fails
        }
    }

    /**
     * Returns a string representation of the donor.
     * Used for debugging and display.
     */
    @Override
    public String toString() {
        return name + " (" + bloodGroup + ")";
    }
}