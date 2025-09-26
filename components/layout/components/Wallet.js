// import styled from "styled-components";
// import { ethers } from "ethers";
// import { useState } from "react";


// const networks = {
//   polygon: {
//     chainId: `0x${Number(80001).toString(16)}`,
//     chainName: "Polygon Testnet",
//     nativeCurrency: {
//       name: "MATIC",
//       symbol: "MATIC",
//       decimals: 18,
//     },
//     rpcUrls: ["https://rpc-mumbai.maticvigil.com/"],
//     blockExplorerUrls: ["https://amoy.polygonscan.com/"],
//   },
// };


// const Wallet = () => {
//   const [address, setAddress] = useState("");
//   const [balance, setBalance] = useState("");


//   const connectWallet = async () => {
//     await window.ethereum.request({ method: "eth_requestAccounts" });
//     const provider = new ethers.providers.Web3Provider(window.ethereum, "any");
//     if (provider.network !== "matic") {
//       await window.ethereum.request({
//         method: "wallet_addEthereumChain",
//         params: [
//           {
//             ...networks["polygon"],
//           },
//         ],
//       });
//     } 
//       const account = provider.getSigner();
//       const Address = await account.getAddress();
//       setAddress(Address);
//       const Balance = ethers.utils.formatEther(await account.getBalance());
//       setBalance(Balance);
    
//   };

//   return (
//     <ConnectWalletWrapper onClick={connectWallet}>
//       {balance == '' ? <Balance></Balance> : <Balance>{balance.slice(0,4)} Matic</Balance> }
//       {address == '' ? <Address>Connect Wallet</Address> : <Address>{address.slice(0,6)}...{address.slice(39)}</Address>}
//     </ConnectWalletWrapper>
//   );
// };

// const ConnectWalletWrapper = styled.div`
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   background-color: ${(props) => props.theme.bgDiv};
//   padding: 5px 9px;
//   height: 100%;
//   color: ${(props) => props.theme.color};
//   border-radius: 10px;
//   margin-right: 15px;
//   font-family: 'Roboto';
//   font-weight: bold;
//   font-size: small;
//   cursor: pointer;
// `;

// const Address = styled.h2`
//     background-color: ${(props) => props.theme.bgSubDiv};
//     height: 100%;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     padding: 0 5px 0 5px;
//     border-radius: 10px;
// `

// const Balance = styled.h2`
//     display: flex;
//     height: 100%;
//     align-items: center;
//     justify-content: center;
//     margin-right: 5px;
// `

// export default Wallet;

import styled from "styled-components";
import { ethers } from "ethers";
import { useState } from "react";

const AMOY_NETWORK = {
  chainId: '0x13882', // 80002 in hex
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: ['https://rpc-amoy.polygon.technology'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

const Wallet = () => {
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  const switchToAmoy = async () => {
    try {
      // First try to switch to Amoy
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: AMOY_NETWORK.chainId }],
      });
      return true;
    } catch (switchError) {
      // 4902: Chain not added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [AMOY_NETWORK],
          });
          return true;
        } catch (addError) {
          console.error('Error adding Amoy network:', addError);
          setError('Failed to add Amoy network. Please add it manually in MetaMask.');
          return false;
        }
      } else if (switchError.code === 4001) {
        setError('Please connect to the Amoy network to continue');
        return false;
      }
      console.error('Error switching to Amoy:', switchError);
      return false;
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install it first.');
      return;
    }

    try {
      setIsConnecting(true);
      setError('');

      // Request account access first
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });

      // Switch to or add Amoy network
      const switched = await switchToAmoy();
      if (!switched) {
        setIsConnecting(false);
        return;
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const userAddress = accounts[0];
      const userBalance = ethers.utils.formatEther(await signer.getBalance());
      
      setAddress(userAddress);
      setBalance(parseFloat(userBalance).toFixed(4));
      
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError(error.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <>
      <ConnectWalletWrapper 
        onClick={connectWallet} 
        disabled={isConnecting}
        title={isConnecting ? 'Connecting...' : 'Connect to MetaMask'}
      >
        {isConnecting ? (
          <Balance>Connecting...</Balance>
        ) : (
          <>
            {balance ? (
              <Balance>{balance} MATIC</Balance>
            ) : null}
            <Address>
              {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Connect Wallet'}
            </Address>
          </>
        )}
      </ConnectWalletWrapper>
      {error && <ErrorText>{error}</ErrorText>}
    </>
  );
};

const ConnectWalletWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: ${(props) => props.theme.bgDiv};
  padding: 8px 12px;
  height: 40px;
  color: ${(props) => props.theme.color};
  border-radius: 10px;
  margin-right: 15px;
  font-family: 'Roboto', sans-serif;
  font-weight: 500;
  font-size: 14px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  opacity: ${props => props.disabled ? 0.7 : 1};
  transition: all 0.2s ease;
  border: 1px solid ${props => props.theme.borderColor || '#2c2f36'};
  
  &:hover {
    background-color: ${props => !props.disabled && (props.theme.bgDivHover || '#2c2f36')};
  }
`;

const Address = styled.h2`
  background-color: ${(props) => props.theme.bgSubDiv};
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px 0 5px;
  border-radius: 10px;
`;

const Balance = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  color: ${props => props.theme.primaryColor || '#2172e5'};
  font-weight: 600;
`;

const ErrorText = styled.div`
  color: #ff4d4f;
  font-size: 12px;
  margin-top: 5px;
  text-align: center;
  max-width: 200px;
  word-break: break-word;
`;

export default Wallet;
