import React, { useEffect, useState } from 'react';
import { Container, Card, Button, Form, Row, Col, Spinner, Alert, Modal } from 'react-bootstrap';
// import axios from 'axios'; // Uncomment for real API

import { getAlumniProfileByUserId, updateAlumniProfileByUserId } from '../service/alumni/alumniSelfService';
import { useNavigate } from 'react-router-dom';
import { getToken } from '../service/tokenService';

function AlumniDashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    const auth = getToken();
    if (!auth || (auth.role !== 'ROLE_ALUMNI' && auth.role !== 'ALUMNI')) {
      navigate(auth ? '/not-authorized' : '/login', { replace: true });
    }
  }, [navigate]);


  const [profile, setProfile] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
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
        setProfile(res.data);
        if (res.data && res.data.alumniId) {
          localStorage.setItem('alumniId', res.data.alumniId);
        }
        // Flatten form state for editing
        setForm({
          name: res.data.user?.name || '',
          email: res.data.user?.email || '',
          batchYear: res.data.batchYear || '',
          currentCompany: res.data.currentCompany || '',
          domain: res.data.domain || ''
        });
      })
      .catch(err => {
        setError(err.response?.data || 'Failed to fetch profile.');
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const userId = localStorage.getItem('userId');
    try {
      await updateAlumniProfileByUserId(userId, form);
      setProfile(form);
      setEdit(false);
      setMessage('Profile updated!');
    } catch (err) {
      setError(err.response?.data || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Container className="mt-4 text-center"><Spinner animation="border" /></Container>;
  if (error) return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;

  return (
    <div className="alumni-bg homepage-flex-wrapper">
      <Container style={{ marginTop: 30 }}>
        <h2 className="mb-4 text-white">Alumni Dashboard</h2>
        {message && <Alert variant="success" onClose={() => setMessage(null)} dismissible>{message}</Alert>}
        <Card className="alumni-card">
          <Card.Body>
            {edit ? (
              <Form onSubmit={handleUpdate}>
                <Row>
                  <Col md={6}><Form.Group><Form.Label>Name</Form.Label><Form.Control name="name" value={form.name} onChange={handleChange} required /></Form.Group></Col>
                  <Col md={6}><Form.Group><Form.Label>Email</Form.Label><Form.Control name="email" value={form.email} onChange={handleChange} required /></Form.Group></Col>
                </Row>
                <Row className="mt-2">
                  <Col md={4}><Form.Group><Form.Label>Batch</Form.Label><Form.Control name="batchYear" value={form.batchYear} onChange={handleChange} required /></Form.Group></Col>
                  <Col md={4}><Form.Group><Form.Label>Company</Form.Label><Form.Control name="currentCompany" value={form.currentCompany} onChange={handleChange} /></Form.Group></Col>
                  <Col md={4}><Form.Group><Form.Label>Domain</Form.Label><Form.Control name="domain" value={form.domain} onChange={handleChange} /></Form.Group></Col>
                </Row>
                <Button type="submit" className="alumni-btn mt-3">Save</Button>
                <Button variant="secondary" className="mt-3 ms-2" onClick={() => setEdit(false)}>Cancel</Button>
              </Form>
            ) : (
              <>
                <p><b>Name:</b> {profile.user?.name}</p>
                <p><b>Email:</b> {profile.user?.email}</p>
                <p><b>Batch:</b> {profile.batchYear}</p>
                <p><b>Company:</b> {profile.currentCompany}</p>
                <p><b>Domain:</b> {profile.domain}</p>
                <Button className="alumni-btn" onClick={() => setEdit(true)}>Edit Profile</Button>
              </>
            )}
          </Card.Body>
        </Card>

      </Container>
    </div>
  );
}

export default AlumniDashboard;
