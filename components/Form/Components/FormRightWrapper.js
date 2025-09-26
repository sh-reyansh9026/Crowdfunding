// components/Form/Components/FormRightWrapper.js
import styled from 'styled-components';
import { useState, useContext } from 'react';
import { toast } from 'react-toastify';
import { TailSpin } from 'react-loader-spinner';
import { FormState } from '../Form';

const FormRightWrapper = () => {
  const { 
    form, 
    setForm, 
    image, 
    setImage, 
    startCampaign, 
    setStoryUrl, 
    setImageUrl, 
    setUploaded: setFormUploaded 
  } = useContext(FormState);

  const [uploaded, setUploaded] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  const uploadFiles = async (e) => {
    e.preventDefault();
    setUploadLoading(true);
    let storyUrl = null;
    let imageUrl = null;

    try {
      // Upload Story
      if (form.story && form.story.trim() !== "") {
        try {
          const storyBlob = new Blob([form.story], { type: "text/plain" });
          const storyFormData = new FormData();
          storyFormData.append("file", storyBlob, "story.txt");
          storyFormData.append("type", "text/plain");

          console.log('Uploading story to IPFS...');
          const storyRes = await fetch("/api/upload", {
            method: "POST",
            body: storyFormData,
          });
        
          const responseText = await storyRes.text();
          let storyData;
          try {
            storyData = JSON.parse(responseText);
          } catch (e) {
            console.error('Failed to parse JSON response:', responseText);
            throw new Error('Invalid server response');
          }
          
          if (!storyRes.ok) {
            console.error('Upload failed with status:', storyRes.status);
            console.error('Response:', storyData);
            throw new Error(storyData.error || `Upload failed with status ${storyRes.status}`);
          }
          
          if (!storyData.path) {
            throw new Error('No path returned from IPFS upload');
          }
          
          setStoryUrl(storyData.path);
          console.log("Story uploaded to IPFS:", storyData.path);
        } catch (error) {
          console.error('Error uploading story:', error);
          throw new Error(`Story upload failed: ${error.message}`);
        }
      }

      // Upload Image
      if (image !== null) {
        try {
          const imageFormData = new FormData();
          // Ensure we have a proper file object
          let imageFile = image;
          
          // If it's not a File or Blob, create a Blob from it
          if (!(imageFile instanceof File) && !(imageFile instanceof Blob)) {
            const blobOptions = imageFile.type ? { type: imageFile.type } : {};
            imageFile = new Blob([imageFile], blobOptions);
          }
          
          // Generate a filename if not present
          const fileName = imageFile.name || `image-${Date.now()}.${imageFile.type?.split('/')[1] || 'jpg'}`;
          
          // Append the file with proper metadata
          imageFormData.append("file", imageFile, fileName);
          imageFormData.append("type", imageFile.type || "image/jpeg");

          console.log('Uploading image to IPFS...', { 
            fileName, 
            type: imageFile.type,
            size: imageFile.size 
          });
          
          const imageRes = await fetch("/api/upload", {
            method: "POST",
            body: imageFormData,
          });

          const imageResponseText = await imageRes.text();
          let imageData;
          try {
            imageData = JSON.parse(imageResponseText);
          } catch (e) {
            console.error('Failed to parse image upload response:', imageResponseText);
            throw new Error('Invalid server response for image upload');
          }

          if (!imageRes.ok) {
            console.error('Image upload failed with status:', imageRes.status);
            console.error('Response:', imageData);
            throw new Error(imageData.error || `Image upload failed with status ${imageRes.status}`);
          }

          if (!imageData.path) {
            throw new Error('No path returned from IPFS image upload');
          }

          setImageUrl(imageData.path);
          console.log("Image uploaded to IPFS:", imageData.path);
        } catch (error) {
          console.error('Error uploading image:', error);
          throw new Error(`Image upload failed: ${error.message}`);
        }
      }

      setUploaded(true);
      setFormUploaded(true);
      toast.success("Files Uploaded Successfully");
    } catch (err) {
      console.error('Upload error details:', {
        message: err.message,
        stack: err.stack,
        name: err.name
      });
      toast.error(err.message || "Error uploading files. Please check the console for details.");
    } finally {
      setUploadLoading(false);
    }
  };

  return (
    <FormRight>
      <FormInput>
        <FormRow>
          <RowFirstInput>
            <label>Required Amount</label>
            <Input
              onChange={(e) => setForm({ ...form, requiredAmount: e.target.value })}
              value={form.requiredAmount || ''}
              name="requiredAmount"
              type="number"
              placeholder="Required Amount"
            />
          </RowFirstInput>
          <RowSecondInput>
            <label>Choose Category</label>
            <Select
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              value={form.category || ''}
              name="category"
            >
              <option>Education</option>
              <option>Health</option>
              <option>Animal</option>
            </Select>
          </RowSecondInput>
        </FormRow>
      </FormInput>

      <FormInput>
        <label>Select Image</label>
        <Image
          alt="dapp"
          onChange={(e) => setImage(e.target.files[0])}
          type="file"
          accept="image/*"
        />
      </FormInput>

      {uploadLoading ? (
        <Button>
          <TailSpin color="#fff" height={20} />
        </Button>
      ) : !uploaded ? (
        <Button onClick={uploadFiles}>Upload Files to IPFS</Button>
      ) : (
        <Button style={{ cursor: "no-drop" }}>
          Files Uploaded Successfully
        </Button>
      )}

      <Button onClick={startCampaign} disabled={!uploaded}>Start Campaign</Button>
    </FormRight>
  );
};

export default FormRightWrapper;

// ------------------ Styled Components ------------------

const FormRight = styled.div`
  width: 45%;
`;

const FormInput = styled.div`
  display: flex;
  flex-direction: column;
  font-family: 'poppins';
  margin-top: 10px;
`;

const FormRow = styled.div`
  display: flex;
  justify-content: space-between;
  width: 100%;
`;

const Input = styled.input`
  padding: 15px;
  background-color: ${(props) => props.theme.bgDiv};
  color: ${(props) => props.theme.color};
  margin-top: 4px;
  border: none;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  &::placeholder {
    color: ${(props) => props.theme.placeholderColor};
  }
  width: 100%;
`;

const Select = styled.select`
  padding: 15px;
  background-color: ${(props) => props.theme.bgDiv};
  color: ${(props) => props.theme.color};
  margin-top: 4px;
  border: none;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  width: 100%;
  cursor: pointer;
`;

const Image = styled.input`
  background-color: ${(props) => props.theme.bgDiv};
  color: ${(props) => props.theme.color};
  margin-top: 4px;
  border: none;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  &::file-selector-button {
    padding: 10px;
    background-color: ${(props) => props.theme.bgSubDiv};
    color: ${(props) => props.theme.color};
    border: none;
    border-radius: 5px;
    cursor: pointer;
    margin-right: 10px;
  }
`;

const Button = styled.button`
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 15px;
  color: white;
  background-color: #00b712;
  border: none;
  margin-top: 20px;
  cursor: pointer;
  font-weight: bold;
  font-size: 14px;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background-color: #5aff15;
    color: black;
  }

  &:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
    color: #666666;
  }
`;

const RowFirstInput = styled.div`
  display: flex;
  flex-direction: column;
  width: 45%;
`;

const RowSecondInput = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
`;