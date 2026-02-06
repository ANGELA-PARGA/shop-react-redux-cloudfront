import React from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";

type CSVFileImportProps = {
  url: string;
  title: string;
};

export default function CSVFileImport({ url, title }: CSVFileImportProps) {
  const [file, setFile] = React.useState<File>();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setFile(file);
    }
  };

  const removeFile = () => {
    setFile(undefined);
  };

  const uploadFile = async () => {
    console.log("uploadFile to", url);

    if (!file) {
      alert("Please select a file first");
      return;
    }

    try {
      
      const authToken = localStorage.getItem('authorization_token');

      if (!authToken) {
        alert('Authentication required. Please provide authorization token in localStorage.');
        return;
      }

    
      const presignedUrlResponse = await fetch(`${url}?name=${encodeURIComponent(file.name)}`, {
        method: "GET",
        headers: {
          'Authorization': `Basic ${authToken}`,
        },
      });

      
      if (presignedUrlResponse.status === 401) {
        alert('Authentication required. Please provide valid credentials.');
        console.error('401 Unauthorized: Missing or invalid authorization header');
        return;
      }

      if (presignedUrlResponse.status === 403) {
        alert('Access denied. Invalid credentials.');
        console.error('403 Forbidden: Invalid credentials provided');
        return;
      }

      if (!presignedUrlResponse.ok) {
        throw new Error(`Failed to get presigned URL: ${presignedUrlResponse.statusText}`);
      }

      const { url: presignedUrl } = await presignedUrlResponse.json();
      console.log("File to upload: ", file.name);
      console.log("Uploading to: ", presignedUrl);

      const uploadResult = await fetch(presignedUrl, {
        method: "PUT",
        body: file,
        headers: {
          'Content-Type': 'text/csv',
        },
      });

      if (!uploadResult.ok) {
        throw new Error(`Failed to upload file: ${uploadResult.statusText}`);
      }

      console.log("Upload successful!");
      alert(`File "${file.name}" uploaded successfully!`);
      
      setFile(undefined);
    } catch (error) {
      console.error("Error uploading file:", error);
      alert(`Error uploading file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {!file ? (
        <input type="file" onChange={onFileChange} />
      ) : (
        <div>
          <button onClick={removeFile}>Remove file</button>
          <button onClick={uploadFile}>Upload file</button>
        </div>
      )}
    </Box>
  );
}
