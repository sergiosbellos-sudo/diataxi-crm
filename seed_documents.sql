-- Seed data for Engineering Services and Required Documents

-- 1. Clear existing templates (optional, use with caution)
-- DELETE FROM public.step_documents;
-- DELETE FROM public.pipeline_steps;

-- Function to handle inserts and return IDs (conceptually)
-- We'll use a transaction block

DO $$
DECLARE
    step_id UUID;
BEGIN

    -- ==========================================
    -- 1. ΝΟΜΙΜΟΠΟΙΗΣΗ ΑΥΘΑΙΡΕΤΟΥ
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Νομιμοποίηση Αυθαιρέτου', 'Συγκέντρωση δικαιολογητικών για την υπαγωγή στο Ν. 4495/17', 1, 'both', 'nomimopoihsh')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Συμβόλαιο Ιδιοκτησίας', 'Τίτλοι ιδιοκτησίας του ακινήτου', true, 1),
    (step_id, 'Ε9 (Πρόσφατο)', 'Αντίγραφο Ε9 όπου φαίνεται το ακίνητο', true, 2),
    (step_id, 'Υπεύθυνη Δήλωση Ιδιοκτήτη', 'Επικυρωμένη μέσω gov.gr ή ΚΕΠ', true, 3),
    (step_id, 'Εξουσιοδότηση Μηχανικού', 'Εξουσιοδότηση για την υποβολή στο ΤΕΕ', true, 4),
    (step_id, 'Στέλεχος Οικοδομικής Άδειας', 'Εφόσον υπάρχει άδεια', false, 5),
    (step_id, 'Τοπογραφικό Διάγραμμα', 'Εγκεκριμένο σχέδιο από την άδεια', false, 6),
    (step_id, 'Κατόψεις / Τομές', 'Σχέδια που συνοδεύουν την άδεια', false, 7),
    (step_id, 'Αποδεικτικά Παλαιότητας', 'Αεροφωτογραφίες, δημόσια έγγραφα προ 28/07/2011', true, 8);

    -- ==========================================
    -- 2. ΠΕΑ (Πιστοποιητικό Ενεργειακής Απόδοσης)
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Έκδοση ΠΕΑ', 'Απαιτούμενα στοιχεία για ενεργειακή επιθεώρηση', 1, 'both', 'pea')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Συμβόλαιο Ακινήτου', 'Για ταυτοποίηση ιδιοκτησίας', true, 1),
    (step_id, 'ΚΑΕΚ (Κτηματολόγιο)', 'Κωδικός Αριθμός Εθνικού Κτηματολογίου', true, 2),
    (step_id, 'Κάτοψη Ιδιοκτησίας', 'Από την πολεοδομία ή τον μηχανικό', true, 3),
    (step_id, 'Φύλλο Συντήρησης Λέβητα', 'Για συστήματα θέρμανσης', false, 4),
    (step_id, 'Στοιχεία Ιδιοκτήτη (ΑΦΜ/ΔΟΥ)', 'Για την έκδοση του παραστατικού', true, 5),
    (step_id, 'Τιμολόγια Παρεμβάσεων', 'Αν έχουν γίνει μονώσεις/κουφώματα', false, 6);

    -- ==========================================
    -- 3. ΗΤΚ (Ηλεκτρονική Ταυτότητα Κτιρίου)
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Ηλεκτρονική Ταυτότητα Κτιρίου', 'Πλήρης ψηφιακός φάκελος ακινήτου', 1, 'both', 'htk')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Στέλεχος Οικοδομικής Άδειας', 'Όλες οι άδειες του ακινήτου', true, 1),
    (step_id, 'Εγκεκριμένα Σχέδια Πολεοδομίας', 'Τοπογραφικό, Διάγραμμα Κάλυψης, Κατόψεις', true, 2),
    (step_id, 'Τίτλοι Ιδιοκτησίας & Ε9', 'Συμβόλαια και πρόσφατο Ε9', true, 3),
    (step_id, 'Πιστοποιητικό Ενεργειακής Απόδοσης (ΠΕΑ)', 'Σε ισχύ', true, 4),
    (step_id, 'Βεβαίωση Τακτοποίησης Αυθαιρέτου', 'Εφόσον έχουν γίνει υπαγωγές', false, 5),
    (step_id, 'Πίνακας Χιλιοστών', 'Για οριζόντιες ιδιοκτησίες', false, 6),
    (step_id, 'Πιστοποιητικό Κτηματολογίου', 'Απόσπασμα κτηματολογικού διαγράμματος', true, 7);

    -- ==========================================
    -- 4. ΕΞΟΙΚΟΝΟΜΩ
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Πρόγραμμα Εξοικονομώ', 'Δικαιολογητικά για ένταξη στο πρόγραμμα', 1, 'both', 'exoikonomo')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Εκκαθαριστικό Σημείωμα', 'Για εισοδηματικά κριτήρια', true, 1),
    (step_id, 'Αστυνομική Ταυτότητα', 'ΑΔΤ ή Διαβατήριο', true, 2),
    (step_id, 'Ηλεκτρονική Ταυτότητα Κτιρίου (ΗΤΚ)', 'Υποχρεωτική για την αίτηση', true, 3),
    (step_id, '1ο ΠΕΑ (Πριν τις παρεμβάσεις)', 'Ενεργειακό πιστοποιητικό βάσης', true, 4),
    (step_id, 'Συναίνεση Συνιδιοκτητών', 'Εάν απαιτείται', false, 5),
    (step_id, 'Οικοδομική Άδεια / Νομιμότητα', 'Απόδειξη νομιμότητας κτιρίου', true, 6);

    -- ==========================================
    -- 5. ΑΝΑΚΑΙΝΙΖΩ - ΝΟΙΚΙΑΖΩ
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Ανακαινίζω - Νοικιάζω', 'Έλεγχος προϋποθέσεων και φακέλου', 1, 'anakainizw_2026', 'anakainizw_noikiazw')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Έντυπο Ε2 (3ετία)', 'Απόδειξη ότι το ακίνητο ήταν κενό', true, 1),
    (step_id, 'Ε9 & Συμβόλαιο', 'Για έλεγχο ποσοστού ιδιοκτησίας (>50%)', true, 2),
    (step_id, 'Ηλεκτρονικό Μισθωτήριο (Μετά)', 'Δέσμευση για 3ετή μίσθωση', true, 3),
    (step_id, 'Τιμολόγια Εργασιών (Ηλεκτρονικά)', 'Πληρωμή μέσω κάρτας/εμβάσματος', true, 4);

    -- ==========================================
    -- 6. ΕΕΔΜΚ (Μικρή Κλίμακα)
    -- ==========================================
    INSERT INTO public.pipeline_steps (name, description, order_index, client_type, service_type)
    VALUES ('Έγκριση Μικρής Κλίμακας (ΕΕΔΜΚ)', 'Δικαιολογητικά για έκδοση έγκρισης εργασιών', 1, 'both', 'eedmk')
    RETURNING id INTO step_id;

    INSERT INTO public.step_documents (step_id, document_name, description, is_required, order_index) VALUES
    (step_id, 'Τεχνική Έκθεση Μηχανικού', 'Περιγραφή εργασιών και προϋπολογισμός', true, 1),
    (step_id, 'Φωτογραφίες Ακινήτου', 'Εξωτερική και εσωτερική κατάσταση', true, 2),
    (step_id, 'Συναίνεση Συνιδιοκτητών', 'Για εργασίες σε κοινόχρηστα', false, 3),
    (step_id, 'Στοιχεία Διαχείρισης Αποβλήτων (ΣΔΑ)', 'Σύμβαση με διαχειριστή ΑΕΚΚ', false, 4),
    (step_id, 'Απόσπασμα Κτηματολογίου', 'Για ταυτοποίηση ακινήτου', true, 5),
    (step_id, 'Εγκρίσεις Φορέων (ΣΑ, Δασαρχείο κλπ)', 'Αναλόγως την περιοχή', false, 6);

END $$;
