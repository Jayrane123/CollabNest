import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getToken } from '../service/tokenService';
import { Card, Container, Row, Col, Button, Badge, Modal, Form, Alert, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { applyForReferralApplication } from '../service/referralService';

// Remove dummyReferrals; use backend data

const statusVariant = {
  'Not Applied': 'secondary',
  'Pending': 'warning',
  'Rejected': 'danger',
  'Approved': 'success',
};

const StudentReferrals = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const auth = getToken();
    if (!auth || (auth.role !== 'ROLE_STUDENT' && auth.role !== 'STUDENT')) {
      navigate('/not-authorized', { replace: true });
    }
  }, [navigate]);

  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [applyMsg, setApplyMsg] = useState(null);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyReason, setApplyReason] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const studentId = localStorage.getItem('studentId') || localStorage.getItem('userId');

  useEffect(() => {
    const fetchActiveReferrals = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await import('../service/referralService').then(mod => mod.getActiveReferralsWithStatus(studentId));
        setReferrals(res.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError('No student profile found. Please visit your profile page to complete your student registration.');
        } else if (err.response && err.response.status === 403) {
          setError('You are not authorized to view referrals. Please log in as a student.');
        } else {
          setError('Failed to load referrals.');
        }
      }
      setLoading(false);
    };
    if (studentId) fetchActiveReferrals();
  }, [studentId]);

  const handleShow = (ref) => {
    setSelected(ref);
    // Prefill resumeUrl if available from student profile
    const sid = localStorage.getItem('studentId');
    if (sid) {
      import('../service/student/studentSelfService').then(mod => mod.getStudentProfileByUserId(localStorage.getItem('userId')))
        .then(res => {
          if (res.data && res.data.resumeUrl) setResumeUrl(res.data.resumeUrl);
          else setResumeUrl('');
        })
        .catch(() => setResumeUrl(''));
    } else {
      setResumeUrl('');
    }
    setShowModal(true);
    setApplyMsg(null);
  };
  const handleClose = () => {
    setShowModal(false);
    setSelected(null);
    setApplyMsg(null);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    let sid = localStorage.getItem('studentId');
    if (!sid) {
      // Try to fetch using userId
      const userId = localStorage.getItem('userId');
      if (userId) {
        try {
          const res = await import('../service/student/studentSelfService').then(mod => mod.getStudentProfileByUserId(userId));
          if (res.data && res.data.id) {
            sid = res.data.id;
            localStorage.setItem('studentId', sid);
          }
        } catch (err) {
          if (err.response && err.response.status === 404) {
            setApplyMsg(
              <>
                No student profile found.{' '}
                <a href="/student/profile" style={{color:'#0d6efd', textDecoration:'underline'}}>Click here to complete your profile.</a>
              </>
            );
          } else {
            setApplyMsg(
              <>
                Error: Could not fetch student profile.{' '}
                <a href="/student/profile" style={{color:'#0d6efd', textDecoration:'underline'}}>Go to profile page</a>
              </>
            );
          }
          return;
        }
      }
    }
    if (!sid) {
      setApplyMsg(
        <>
          Error: No studentId found.{' '}
          <a href="/student/profile" style={{color:'#0d6efd', textDecoration:'underline'}}>Click here to complete your profile.</a>
        </>
      );
      return;
    }
    if (!selected || !selected.referralId) {
      setApplyMsg('Error: No referral selected.');
      return;
    }
    setApplyLoading(true);
    try {
      console.log('Applying with:', { referralId: selected.referralId, studentId: sid, reason: applyReason, resumeUrl });
      await applyForReferralApplication(selected.referralId, sid, resumeUrl);
      setApplyMsg('Application submitted!');
      // Optionally refresh referrals here if you want to update UI
      setTimeout(() => {
        setShowModal(false);
        setSelected(null);
        setApplyMsg(null);
      }, 1500);
    } catch (err) {
      if (err.response) {
        switch (err.response.status) {
          case 409:
            setApplyMsg('You have already applied for this referral.');
            break;
          case 404:
            setApplyMsg('Referral or student not found. Please refresh and try again.');
            break;
          case 403:
            setApplyMsg('You are not authorized to apply for this referral.');
            break;
          case 400:
            setApplyMsg('Invalid request. Please check your details and try again.');
            break;
          default:
            setApplyMsg('Failed to apply.');
        }
      } else {
        setApplyMsg('Failed to apply.');
      }
      console.error('Apply error:', err);
    } finally {
      setApplyLoading(false);
    }
  };

  return (
    <div className="homepage-bg homepage-flex-wrapper">
      <div className="d-flex flex-column justify-content-center align-items-center min-vh-100 w-100">
        <Container className="my-5" style={{ maxWidth: 900 }}>
          <h3 className="text-white mb-4">Referrals</h3>
          {loading ? (
            <div className="text-center my-5"><Spinner animation="border" /></div>
          ) : error ? (
            <Alert variant="danger">{error}</Alert>
          ) : (
            <>
              <Row>
                {referrals.map(ref => {
      // Assume ref.isApproved or ref.status === 'APPROVED' means expired
      const isExpired = ref.isApproved || ref.status === 'APPROVED';
      return (
        <Col md={6} key={ref.referralId} className="mb-4">
          <Card
            onClick={isExpired ? undefined : () => handleShow(ref)}
            style={{ cursor: isExpired ? 'not-allowed' : 'pointer', opacity: isExpired ? 0.7 : 1 }}
          >
            <Card.Body>
              <Row>
                <Col xs={3}>
                  {/* Optionally use alumni image if present */}
                  {ref.alumni?.image ? (
                    <img src={ref.alumni.image} alt="alumni" className="img-fluid rounded-circle" />
                  ) : (
                    <div className="img-placeholder rounded-circle" style={{width: 64, height: 64, background: '#ccc'}} />
                  )}
                </Col>
                <Col>
                  <Card.Title>
                    {ref.alumni?.name || 'Alumni'}{' '}
                    {isExpired && <Badge bg="danger" className="ms-2">Expired</Badge>}
                  </Card.Title>
                  <Card.Text>
                    <b>Company:</b> {ref.company || ''}<br/>
                    <b>Location:</b> {ref.location || ''}<br/>
                    <b>Description:</b> {ref.description || ''}
                  </Card.Text>
                  {ref.hasApplied ? (
                    <Badge bg="success" className="mb-2">Applied</Badge>
                  ) : (
                    <Button variant="primary" onClick={() => handleShow(ref)} disabled={ref.hasApplied}>Apply</Button>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      );
    })}
              </Row>
              <Modal show={showModal} onHide={handleClose} centered>
                <Modal.Header closeButton>
                  <Modal.Title>Referral Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  {selected && (
                    <>
                      <Row className="mb-3">
                        <Col xs={3}>
                          <img src={selected.alumni?.image || 'https://via.placeholder.com/64'} alt="alumni" className="img-fluid rounded-circle" />
                        </Col>
                        <Col>
                          <h5>{selected.alumni?.name || 'Alumni'}</h5>
                        
                          <div><b>Company:</b> {selected.company || ''}</div>
                          <div><b>Location:</b> {selected.location || ''}</div>
                          <div><b>Description:</b> {selected.description || ''}</div>
                        </Col>
                      </Row>
                      <p>{selected.description}</p>
                      <Form onSubmit={handleApply}>
                        <Form.Group className="mb-3">
                          <Form.Label>Resume URL</Form.Label>
                          <Form.Control type="url" value={resumeUrl} onChange={e => setResumeUrl(e.target.value)} disabled={applyLoading} placeholder="Paste your resume link here" required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                          <Form.Label>Why are you a good fit?</Form.Label>
                          <Form.Control as="textarea" rows={3} value={applyReason} onChange={e => setApplyReason(e.target.value)} disabled={applyLoading} />
                        </Form.Group>
                        <Button variant="primary" type="submit" className="home-btn w-100" disabled={applyLoading}>
                          {applyLoading ? 'Applying...' : 'Apply'}
                        </Button>
                        {applyMsg && <Alert className="mt-2" variant={applyMsg.includes('success') ? 'success' : 'info'}>{applyMsg}</Alert>}
                      </Form>
                    </>
                  )}
                </Modal.Body>
              </Modal>
            </>
          )}
        </Container>
      </div>
    </div>
  );
};

export default StudentReferrals;
