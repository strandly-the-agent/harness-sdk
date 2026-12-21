use std::io::ErrorKind;
use std::net::{TcpListener, TcpStream};

use super::refusing_address;

#[test]
fn should_refuse_connections_when_a_client_connects_to_the_refusing_address() {
    let error = TcpStream::connect(refusing_address()).unwrap_err();
    assert_eq!(error.kind(), ErrorKind::ConnectionRefused);
}

#[test]
fn should_fail_to_bind_when_a_server_takes_the_refusing_address() {
    let error = TcpListener::bind(refusing_address()).unwrap_err();
    assert_eq!(error.kind(), ErrorKind::AddrInUse);
}
