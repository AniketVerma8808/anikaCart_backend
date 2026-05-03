class ApiResponse {
  constructor(status, data = null, message = "Success") {
    this.success = status < 400;
    this.status = status;
    this.data = data;
    this.message = message;
  }
}

export default ApiResponse;
