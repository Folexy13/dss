import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';

const PaymentModal = ({ show, handleClose, onPaymentSuccess }) => {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [memo, setMemo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    console.log('PaymentModal show state changed:', show);
  }, [show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    if (!recipient) {
      toast.error('Please enter a recipient');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      const response = await axios.post('/api/proxy/payment', {
        amount: parseFloat(amount),
        recipient,
        memo: memo || 'Payment from dashboard'
      });
      
      toast.success('Payment sent successfully!');
      
      // Reset form
      setAmount('');
      setRecipient('');
      setMemo('');
      
      // Close modal and refresh dashboard
      handleClose();
      if (onPaymentSuccess) {
        onPaymentSuccess();
      }
      
    } catch (error) {
      console.error('Error sending payment:', error);
      toast.error('Failed to send payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      backdrop="static"
      keyboard={false}
      centered
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <span className="material-icons me-2">send</span>
          Send Payment
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Amount ($)</Form.Label>
            <Form.Control
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Recipient</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter recipient name"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              required
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Memo (Optional)</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter memo"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
            <Form.Text className="text-muted">
              Add a note about this payment
            </Form.Text>
          </Form.Group>
          
          <div className="d-grid gap-2 mt-4">
            <Button 
              variant="primary" 
              type="submit"
              disabled={isSubmitting}
              className="btn-lg"
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Processing...
                </>
              ) : (
                <>
                  <span className="material-icons me-2">send</span>
                  Send Payment
                </>
              )}
            </Button>
            <Button variant="outline-secondary" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default PaymentModal;
