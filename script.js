const YOUR_APPSHEET_ACCESS_KEY = "V2-DIMZn-qj0pb-kJf8E-bfb4C-RqsgR-uSm48-LtxNV-tSrIt";
const YOUR_APP_ID = "c048261a-e8f3-4223-926c-c9d81b4944c4";
const TABLE_NAME = "NHANVIEN";

document.getElementById('employeeForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const statusMessage = document.getElementById('statusMessage');
    const form = event.target;

    // Disable button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang xử lý...';
    statusMessage.style.display = 'none';

    try {
        // Collect Data
        const formData = new FormData(form);
        const data = {};

        // Handle File Input (Convert to Base64)
        const fileInput = document.getElementById('HINH');
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const base64 = await toBase64(file);
            data['HINH'] = base64; // Or handle as filename depending on AppSheet config, but Base64 is safer for "data" transmission if supported.
            // Note: AppSheet "Image" columns usually expect a URL or filename. Sending Base64 to a text-compatible column works, 
            // but for Image column it might be tricky. However, this is the requested "upload" behavior.
        }

        // Process other fields
        for (const [key, value] of formData.entries()) {
            if (key === 'HINH') continue; // Skip file input as we handled it
            if (value && value.trim() !== '') { // Filter empty strings
                data[key] = value;
            }
        }

        // Construct Payload
        const payload = {
            Action: 'Add',
            Properties: {
                Locale: 'en-US'
            },
            Rows: [data]
        };

        console.log("Sending Payload:", data);

        const appsheetUrl = `https://api.appsheet.com/api/v2/apps/${YOUR_APP_ID}/tables/${TABLE_NAME}/Action`;

        const response = await fetch(appsheetUrl, {
            method: 'POST',
            headers: {
                'applicationAccessKey': YOUR_APPSHEET_ACCESS_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const text = await response.text();
        console.log('Raw API Response:', text);

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status} - ${text}`);
        }

        const result = text ? JSON.parse(text) : {};
        console.log("Success:", result);

        statusMessage.textContent = 'Cập nhật thành công!';
        statusMessage.className = 'success';
        statusMessage.style.display = 'block';
        statusMessage.style.color = 'green';
        form.reset();

    } catch (error) {
        console.error("Error:", error);
        statusMessage.textContent = 'Có lỗi xảy ra: ' + error.message;
        statusMessage.className = 'error';
        statusMessage.style.display = 'block';
        statusMessage.style.color = 'red';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Cập Nhật Thông Tin';
    }
});

// Helper function to convert file always to Base64
const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});
