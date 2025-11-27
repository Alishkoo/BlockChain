// const contractAddress = "0x138084e546c12e0f4ee9e302f17f6a4ca4aa689d";

// const abi = [
//     {
//         inputs: [{ internalType: "string", name: "_note", type: "string" }],
//         name: "setNote",
//         outputs: [],
//         stateMutability: "nonpayable",
//         type: "function"
//     },
//     {
//         inputs: [],
//         name: "getNote",
//         outputs: [{ internalType: "string", name: "", type: "string" }],
//         stateMutability: "view",
//         type: "function"
//     }
// ];

// let provider;
// let signer;
// let contract;

// async function init() {
//     if (!window.ethereum) {
//         alert("Please install MetaMask!");
//         return;
//     }

//     const provider = new ethers.providers.Web3Provider(window.ethereum);

//     try {
//         const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

//         if (accounts.length === 0) {
//             alert("No account found in MetaMask");
//             return;
//         }

//         const signer = provider.getSigner(accounts[0]);
//         contract = new ethers.Contract(contractAddress, abi, signer);

//         console.log("Contract loaded:", contract);
//     } catch (err) {
//         console.error("User rejected MetaMask or no active wallet", err);
//         alert("Please connect your wallet in MetaMask");
//     }
// }

// window.addEventListener("load", init);


// async function setNote() {
//     if (!contract) {
//         console.error("Contract is not initialized yet!");
//         return;
//     }

//     const note = document.getElementById("note").value;
//     const tx = await contract.setNote(note);
//     await tx.wait();
//     console.log("Note saved on blockchain");
// }

// async function getNote() {
//     if (!contract) {
//         console.error("Contract is not initialized yet!");
//         return;
//     }

//     const note = await contract.getNote();
//     console.log("Note from blockchain:", note);
//     document.getElementById("result").innerText = note;
// }