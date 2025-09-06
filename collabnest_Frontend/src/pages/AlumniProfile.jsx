import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Form, Button, Alert, Image } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getToken } from '../service/tokenService';
import { getAlumniProfileByUserId, updateAlumniProfileByUserId } from '../service/alumni/alumniSelfService';

const AlumniProfile = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const auth = getToken();
    if (!auth || (auth.role !== 'ROLE_ALUMNI' && auth.role !== 'ALUMNI')) {
      navigate('/not-authorized', { replace: true });
    }
  }, [navigate]);

  const [profile, setProfile] = useState(null);
  const [edit, setEdit] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setError('No userId found. Please log in again.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    getAlumniProfileByUserId(userId)
      .then(res => {
        // Ensure dob is always a string in YYYY-MM-DD format for the date input
       setProfile({
         ...res.data,
         dob: res.data.dob ? res.data.dob.toString() : ''
       });
      })
      .catch(() => {
        setError('Failed to fetch profile.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image' && files && files[0]) {
      setProfile({ ...profile, image: URL.createObjectURL(files[0]) });
    } else {
      if (name === 'dob') {
        setProfile({ ...profile, dob: value }); // Always keep dob as string
      } else {
        setProfile({ ...profile, [name]: value });
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const userId = localStorage.getItem('userId');
    try {
      await updateAlumniProfileByUserId(userId, profile);
      setEdit(false);
      setMessage('Profile updated!');
    } catch (err) {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Container className="my-5 text-center"><span>Loading...</span></Container>;
  if (error) return <Container className="my-5"><Alert variant="danger">{error}</Alert></Container>;
  if (!profile) return null;

  return (
    <div className="alumni-bg homepage-flex-wrapper">
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="alumni-card shadow-lg border-0">
              <div style={{ background: 'linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%)', borderTopLeftRadius: 12, borderTopRightRadius: 12 }} className="p-4 mb-0">
                <h2 className="text-white mb-0">Alumni Profile</h2>
              </div>
              <Card.Body className="pt-4">
                <Form onSubmit={handleUpdate}>
                  <Row className="mb-3 align-items-center">
                    <Col md={4} className="text-center border-end">
                      <Image
                        src={profile.image || 'https://via.placeholder.com/140x140?text=Photo'}
                        roundedCircle
                        height={140}
                        width={140}
                        alt="Alumni"
                        className="mb-3 shadow-sm border border-2"
                        style={{ background: '#e0f2fe', padding: 6 }}
                      />
                      {edit && (
                        <Form.Group>
                          <Form.Control type="file" name="image" accept="image/*" onChange={handleChange} />
                        </Form.Group>
                      )}
                    </Col>
                    <Col md={8} className="pt-3">
                      <Form.Group className="mb-2">
                        <Form.Label>Name</Form.Label>
                        <Form.Control name="name" value={profile.user?.name || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Certificate ID</Form.Label>
                        <Form.Control name="certificateId" value={profile.certificateId || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>PNR No</Form.Label>
                        <Form.Control name="prn" value={profile.prn || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Domain</Form.Label>
                        <Form.Control name="domain" value={profile.domain} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Company Name</Form.Label>
                        <Form.Control name="currentCompany" value={profile.currentCompany || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Location</Form.Label>
                        <Form.Control name="location" value={profile.location} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Batch Year</Form.Label>
                        <Form.Control name="batchYear" value={profile.batchYear} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Email</Form.Label>
                        <Form.Control type="email" name="email" value={profile.user?.email || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Contact No</Form.Label>
                        <Form.Control name="phoneNumber" value={profile.phoneNumber || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label>Date of Birth</Form.Label>
                        <Form.Control type="date" name="dob" value={profile.dob || ''} onChange={handleChange} disabled={!edit} />
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="d-flex gap-3 mt-4">
                    {!edit && <Button onClick={() => setEdit(true)} variant="outline-primary" size="lg" className="px-4">Edit Profile</Button>}
                    {edit && <Button type="submit" variant="primary" size="lg" className="px-4">Update Profile</Button>}
                  </div>
                </Form>
                {message && <Alert variant="info" className="mt-3">{message}</Alert>}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AlumniProfile;
